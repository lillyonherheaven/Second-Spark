import { buildAdf } from "../engine/adf";
import { destination, issueSummary, taskTypeId, validTypeId } from "../engine/settings";
import { extract } from "../engine/extract";
import { blockerFingerprint, briefHash, proposalId } from "../engine/proposal-builder";
import { sparkScore } from "../engine/spark-score";
import { withCurrentDecision } from "../engine/visibility";
import { createClients, type JiraClient } from "../integrations/jira.client";
import type { Failure, Wait } from "../integrations/response-guards";
import * as store from "../storage/repository";
import type { Idea, RevivalProposal } from "../types/domain";
import { AppError, serializeError, type FollowUpErrorCode, type ResolverError } from "../types/errors";
import type {
  CreateFollowUpRequest, CreateFollowUpResponse, LinkResult, ProposalRequest, RetryFollowUpLinkResponse,
} from "../types/resolver-contracts";

type Jira = Pick<JiraClient, "getMyPermissions" | "getIssue" | "searchIssues" | "createIssue" |
  "getIssueLinks" | "listIssueTypes" | "listLinkTypes" | "createLink">;
interface Options { jira?: Jira; wait?: Wait; installation?: string; nowMs?: number }
const sleep: Wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const active = new Set<string>();
const busy = () => error("IN_PROGRESS", "A follow-up operation is already in progress.");
const uncertain = () => error("UNCERTAIN", "Jira may have created the issue. Check again to find it by label.");
function error(code: FollowUpErrorCode, message: string): ResolverError {
  return { ok: false, code, message };
}

function jiraError(f: Failure): ResolverError {
  let code: FollowUpErrorCode = "UPSTREAM";
  if (f.code === "VALIDATION") {
    const issueType = Object.keys(f.fieldErrors ?? {}).some(key => /^issuetype(\.id)?$/i.test(key));
    code = issueType || /issue\s*type/i.test(f.message) ? "ISSUE_TYPE_INVALID" : "VALIDATION";
  } else if (f.code === "FORBIDDEN" || f.code === "INSTALL_REQUIRED") code = "FORBIDDEN";
  else if (f.code === "UNAVAILABLE") code = "NOT_FOUND";
  else if (f.code === "RATE_LIMITED") code = "RATE_LIMITED";
  return serializeError(new AppError(code, f.message, f.fieldErrors, f.retryAfterSeconds));
}

async function verify(jira: Jira, idea: Idea, draft: RevivalProposal, target: string, nowMs: number) {
  for (const key of new Set([target, idea.projectKey])) {
    const required = key === target ? ["CREATE_ISSUES", "LINK_ISSUES"] : ["LINK_ISSUES"];
    const access = await jira.getMyPermissions(key, required);
    if (!access.ok) return jiraError(access);
    if (!required.every(p => access.data.permissions[p]?.havePermission)) {
      return error("FORBIDDEN", "Missing Jira permissions in " + key + ".");
    }
  }
  const changed = error("EVIDENCE_CHANGED", "Evidence changed. Run analysis and review the idea again.");
  const evaluation = withCurrentDecision(idea, await store.getDecision(idea.id), nowMs).evaluation;
  if (!evaluation?.score.pass || !Object.values(evaluation.score.gates).every(Boolean) ||
      proposalId(idea) !== draft.id || briefHash(draft.brief) !== draft.briefHash) return changed;

  const original = await jira.getIssue(idea.jiraKey);
  if (!original.ok) return jiraError(original);
  const liveIdea = extract(original.data);
  if (original.data.key !== idea.jiraKey || liveIdea.droppedBlockerCount ||
      (draft.blockerFingerprint && draft.blockerFingerprint !== blockerFingerprint(idea.blockers)) ||
      liveIdea.blockers.length !== idea.blockers.length ||
      idea.blockers.some(b => !liveIdea.blockers.some(live =>
        live.key === b.key && live.discovery === b.discovery && (!b.linkType || b.linkType === live.linkType)))) {
    return changed;
  }
  const fields = original.data.fields;
  if (fields?.labels?.some(label => label.toLowerCase() === "second-spark-rejected")) return changed;
  const blockers = [];
  for (const b of idea.blockers) {
    const live = await jira.getIssue(b.key);
    if (!live.ok) return live.code === "UNAVAILABLE" || live.code === "FORBIDDEN" ? changed : jiraError(live);
    const current = live.data.fields;
    const category = current?.status?.statusCategory?.key;
    if (!category || category !== b.statusCategory ||
        (b.nowState === "resolved" && (category !== "done" || (current?.resolutiondate &&
          Date.parse(current.resolutiondate) !== Date.parse(b.resolvedAt ?? ""))))) return changed;
    blockers.push({ ...b, labels: current?.labels ?? b.labels,
      components: current?.components?.flatMap(c => c.name ? [c.name] : []) ?? b.components });
  }
  const result = sparkScore({
    idea: { ...idea, blockers,
      ownerAccountId: fields?.assignee === undefined ? idea.ownerAccountId : fields.assignee?.accountId,
      tags: fields?.labels ?? idea.tags,
      components: fields?.components?.flatMap(c => c.name ? [c.name] : []) ?? idea.components },
    signals: evaluation.signals, currentRelated: evaluation.currentRelated, nowMs, suppressed: false,
    confluenceAvailable: evaluation.confluence.available,
    confluenceKeyPages: evaluation.confluence.pages.map(ref => ({ ref, raw: ref.keys?.join(" ") ?? ref.excerpt ?? "" })),
  });
  return result.pass ? undefined : changed;
}

function linkFailure(f: Failure): LinkResult {
  const linkError = f.status === 403 ? "Missing Link Issues permission"
    : f.status === 404 ? "Link type not found or issue linking is disabled" : f.message;
  return { link: "failed", linkError };
}

async function link(jira: Jira, key: string, original: string, name: string, wait: Wait): Promise<LinkResult> {
  for (let attempt = 0; ; attempt++) {
    const links = await jira.getIssueLinks(key);
    if (!links.ok) return linkFailure(links);
    if (links.data.some(l => l.type?.name === name &&
        (l.inwardIssue?.key === original || l.outwardIssue?.key === original))) return { link: "already-linked" };
    const types = await jira.listLinkTypes();
    if (!types.ok) return linkFailure(types);
    if (!types.data.some(t => t.name === name && t.inward && t.inward === t.outward)) {
      return { link: "skipped", linkError: "No symmetric link type named " + name + " is available." };
    }
    const result = await jira.createLink({ type: { name }, inwardIssue: { key }, outwardIssue: { key: original } });
    if (result.ok) return { link: "linked" };
    const delay = (result.retryAfterSeconds ?? 1) * 1000;
    if (attempt || result.code !== "RATE_LIMITED" || delay > 2_147_483_647) return linkFailure(result);
    await wait(delay);
  }
}

async function finish(p: RevivalProposal, idea: Idea, jira: Jira, name: string, wait: Wait): Promise<CreateFollowUpResponse> {
  const issueKey = p.createdJiraIssueKey;
  if (!issueKey || issueKey === idea.jiraKey) return error("NOT_FOUND", "No follow-up issue found.");
  let result: LinkResult;
  try {
    result = await link(jira, issueKey, idea.jiraKey, name, wait);
  } catch {
    result = { link: "failed", linkError: "Unable to verify the Jira link." };
  }
  if (p.linkStatus !== result.link) {
    try {
      await store.saveProposal({ ...p, linkStatus: result.link, updatedAt: new Date().toISOString() }, "created");
    } catch {
      // The durable issue key is authoritative. A later link check can refresh this cache.
      console.warn("Could not persist the follow-up link status.");
    }
  }
  const base = idea.url.split("/browse/")[0];
  return { ok: true, issueKey, issueUrl: base + "/browse/" + issueKey, adopted: p.adopted ?? false, ...result };
}

async function perform(request: Omit<CreateFollowUpRequest, "confirm">, retryOnly: boolean,
  options: Options): Promise<CreateFollowUpResponse> {
  const p = await store.getProposal(request.proposalId);
  if (!p) return error("NOT_FOUND", "Proposal not found.");
  if ("needsBriefRebuild" in p) return error("EVIDENCE_CHANGED", "Rebuild the proposal brief.");
  const idea = await store.getIdea(p.ideaId);
  if (!idea) return error("NOT_FOUND", "Idea not found.");
  const nowMs = options.nowMs ?? Date.now();
  const at = new Date(nowMs).toISOString();
  if (retryOnly && p.state !== "created") return error("NOT_FOUND", "No created issue to link.");
  if (p.state === "creating" && nowMs - Date.parse(p.creatingAt ?? p.updatedAt) < 60000) return busy();
  const settings = await store.getProjectSettings(idea.projectKey) ?? await store.getGlobalSettings();
  const config = destination(idea.projectKey, settings);
  const name = config.linkTypeName;
  const wait = options.wait ?? sleep;
  const jira = options.jira ?? createClients(wait, { retrySearch: false }).jira;
  if (p.state === "created") return finish(p, idea, jira, name, wait);

  const recovery = p.state === "creation_uncertain" || p.state === "creating";
  const target = (recovery && p.creationProjectKey) || config.projectKey;
  const summary = issueSummary(p.title);
  if (!recovery) {
    if (!config.issueTypeId) {
      const types = await jira.listIssueTypes(target);
      if (!types.ok) return jiraError(types);
      config.issueTypeId = taskTypeId(types.data) ?? "";
    }
    const review = request.reviewed;
    if (review && (review.projectKey !== target || review.issueTypeId !== config.issueTypeId ||
        review.linkTypeName !== name || review.summary !== summary || review.briefHash !== p.briefHash)) {
      return error("EVIDENCE_CHANGED", "The draft or destination changed. Review it again.");
    }
    if (p.state === "dismissed") return error("EVIDENCE_CHANGED", "This proposal was dismissed.");
    const failure = await verify(jira, idea, p, target, nowMs);
    if (failure) {
      if (failure.code === "EVIDENCE_CHANGED") {
        await store.saveProposal({ ...p, stale: true, lastError: failure.code, updatedAt: at }, p.state);
      }
      return failure;
    }
  }
  const found = await jira.searchIssues({ kind: "duplicate", projectKey: target, proposalId: p.id });
  if (!found.ok) return jiraError(found);
  const match = found.data[0];
  if (found.truncated || found.data.length > 1 || (match && (!match.key?.startsWith(target + "-") ||
      match.key === idea.jiraKey || (match.fields?.labels && !match.fields.labels.includes("spark-proposal-" + p.id))))) {
    return error("UNCERTAIN", "The label search did not identify a unique follow-up.");
  }
  const { creatingAt, lastError, stale, ...base } = p;
  const complete = async (key: string, id: string | undefined, adopted: boolean, expected: RevivalProposal["state"]) => {
    const created: RevivalProposal = {
      ...base, state: "created", creationProjectKey: target, createdJiraIssueKey: key, adopted,
      ...(id && { createdJiraIssueId: id }), updatedAt: at,
    };
    try {
      await store.saveProposal(created, expected);
    } catch {
      return uncertain();
    }
    return finish(created, idea, jira, name, wait);
  };
  if (match?.key) return complete(match.key, match.id, true, p.state);
  // Search can lag a successful POST. Absence is never proof that a timed-out create failed.
  if (recovery) return uncertain();

  const typeId = config.issueTypeId;
  if (!validTypeId(typeId)) return error("ISSUE_TYPE_INVALID", "Configure a Jira issue type.");
  const fields = {
    project: { key: target }, issuetype: { id: typeId }, summary,
    description: buildAdf(p.brief, p.score), labels: ["second-spark-followup", "spark-proposal-" + p.id],
    ...(request.assignToOwner === true && idea.ownerAccountId && { assignee: { accountId: idea.ownerAccountId } }),
  };
  const claim: RevivalProposal = {
    ...base, state: "creating", creatingAt: at, creationProjectKey: target, updatedAt: at,
  };
  try {
    // The conditional state transition claims creation across workers.
    await store.saveProposal(claim, p.state);
  } catch (err) {
    if ((await store.getProposal(p.id))?.state !== p.state) return busy();
    throw err;
  }
  let result;
  try {
    result = await jira.createIssue({ fields });
  } catch {
    result = undefined;
  }
  if (result?.ok) return complete(result.data.key, result.data.id, false, "creating");
  const failure = result && jiraError(result);
  if (!failure || failure.code === "UPSTREAM") {
    try {
      await store.saveProposal({ ...claim, state: "creation_uncertain", lastError: "UNCERTAIN" }, "creating");
    } catch {
      // The original creating claim also forces reconciliation after its timeout.
    }
    return uncertain();
  }
  await store.saveProposal({ ...base, state: "accepted", lastError: failure.code, updatedAt: at }, "creating");
  return failure;
}

async function exclusive(request: ProposalRequest, retryOnly: boolean, options: Options): Promise<CreateFollowUpResponse> {
  const key = JSON.stringify([options.installation, request.proposalId]);
  if (active.has(key)) return busy();
  active.add(key);
  try {
    return await perform(request, retryOnly, options);
  } finally {
    active.delete(key);
  }
}

export async function createFollowUp(request: CreateFollowUpRequest, options: Options = {}): Promise<CreateFollowUpResponse> {
  if (request?.confirm !== true) return error("CONFIRMATION_REQUIRED", "Confirm follow-up creation.");
  return exclusive(request, false, options);
}

export async function retryFollowUpLink(request: ProposalRequest, options: Options = {}): Promise<RetryFollowUpLinkResponse> {
  const result = await exclusive(request, true, options);
  if (!result.ok) return result;
  return { link: result.link, ...(result.linkError && { linkError: result.linkError }) };
}
