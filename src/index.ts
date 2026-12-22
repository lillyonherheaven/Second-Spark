import Resolver, { type Request } from "@forge/resolver";
import { buildBreakdown } from "./engine/breakdown";
import { buildBrief } from "./engine/brief";
import { visibility, withCurrentDecision } from "./engine/visibility";
import { buildDiffCard } from "./engine/diff";
import { freshness } from "./engine/freshness";
import { buildIdeaListItem, proposalId } from "./engine/proposal-builder";
import { canEdit, demoSnippet } from "./integrations/demo-seed";
import { DEFAULT_DORMANT_DAYS, destination, settingsErrors, taskTypeId, validProject } from "./engine/settings";
import type { Failure } from "./integrations/response-guards";
import type { IntegrationStatus } from "./types/resolver-contracts";
import { createClients } from "./integrations/jira.client";
import { runAnalysis } from "./resolvers/analysis.resolver";
import { dismissIdea, dismissProposal, restoreIdea, snoozeIdea } from "./resolvers/decision.resolver";
import { clearHandler, seedHandler } from "./resolvers/demo.resolver";
import { createFollowUp, retryFollowUpLink } from "./resolvers/followup.resolver";
import { createProposal, updateBriefNextStep } from "./resolvers/proposals.resolver";
import * as store from "./storage/repository";
import { AppError, serializeError } from "./types/errors";
import type {
  GetIdeasRequest, GetIdeasResponse, GetIdeaDetailResponse, IdeaRequest, ListSpacesRequest,
  ProjectRequest, SaveSettingsRequest, UpdateBriefNextStepRequest,
} from "./types/resolver-contracts";

function safe<T, R>(fn: (payload: T, actor: string, installation: string) => R) {
  return async ({ payload, context }: Request<T>) => {
    try {
      return await fn(payload, context.accountId ?? "", context.installContext ?? "");
    } catch (error) {
      if (error instanceof AppError) return serializeError(error);
      return serializeError(new AppError("UPSTREAM", "The operation could not be completed."));
    }
  };
}

async function admin(projectKey: string) {
  const access = await createClients().jira.getMyPermissions(projectKey, ["ADMINISTER_PROJECTS", "ADMINISTER"]);
  if (!access.ok) throw new AppError(access.code, access.message, undefined, access.retryAfterSeconds);
  return canEdit(access.data.permissions);
}

async function getSettings({ projectKey }: ProjectRequest) {
  const saved = await store.getProjectSettings(projectKey) ?? await store.getGlobalSettings();
  const settings = { dormantDays: DEFAULT_DORMANT_DAYS, includeMarkedIdeas: true, ...saved, projectKey };
  const target = destination(projectKey, settings);
  if (!target.issueTypeId) {
    const types = await createClients().jira.listIssueTypes(target.projectKey);
    if (!types.ok) throw new AppError(types.code, types.message, undefined, types.retryAfterSeconds);
    const issueTypeId = taskTypeId(types.data);
    if (issueTypeId) settings.followUp = { ...settings.followUp, issueTypeId };
  }
  const canEdit = await admin(projectKey);
  const progress = canEdit ? await store.getSeedProgress(projectKey) : undefined;
  return { settings, canEdit,
    seedNext: progress?.next, confluenceSnippet: demoSnippet(progress?.created) };
}

async function saveSettings({ settings }: SaveSettingsRequest) {
  if (!validProject(settings?.projectKey)) {
    throw new AppError("VALIDATION", "Check the highlighted settings.", { projectKey: "Choose a valid source project." });
  }
  if (!await admin(settings.projectKey)) throw new AppError("FORBIDDEN", "Project administration permission required.");
  const errors = settingsErrors(settings);
  if (Object.keys(errors).length) throw new AppError("VALIDATION", "Check the highlighted settings.", errors);
  const { jira } = createClients();
  const { projectKey, issueTypeId } = destination(settings.projectKey, settings);
  const projects = await jira.listProjects();
  if (!projects.ok) throw new AppError(projects.code, projects.message, undefined, projects.retryAfterSeconds);
  if (!projects.data.some(p => p.key === projectKey)) {
    throw new AppError("VALIDATION", "Check the highlighted settings.", {
      targetProjectKey: "Select an available Jira project by key.",
    });
  }
  const types = await jira.listIssueTypes(projectKey);
  if (!types.ok) throw new AppError(types.code, types.message, undefined, types.retryAfterSeconds);
  if (!types.data.some(t => t.id === issueTypeId && !t.subtask)) errors.issueTypeId = "Choose a valid issue type for " + projectKey + ".";
  const linkName = settings.followUp?.linkTypeName ?? settings.linkTypeName;
  if (linkName) {
    const links = await jira.listLinkTypes();
    if (!links.ok) throw new AppError(links.code, links.message, undefined, links.retryAfterSeconds);
    if (!links.data.some(t => t.name === linkName && t.inward && t.inward === t.outward)) {
      errors.linkTypeName = "Choose an available symmetric link type.";
    }
  }
  if (Object.keys(errors).length) throw new AppError("VALIDATION", "Check the highlighted settings.", errors);
  await store.saveProjectSettings(settings);
  return { settings, canEdit: true };
}

async function probe(read: () => Promise<{ ok: true } | Failure>): Promise<IntegrationStatus> {
  try {
    const result = await read();
    if (result.ok) return "ok";
    if (result.code === "INSTALL_REQUIRED") return "not_installed";
    if (result.code === "FORBIDDEN") return "no_scope";
    if (result.code === "RATE_LIMITED") return "rate_limited";
  } catch {
    // Report the other integration even if this bridge call failed.
  }
  return "unavailable";
}

async function healthCheck() {
  const clients = createClients();
  const [jira, confluence] = await Promise.all([
    probe(() => clients.jira.listProjects()), probe(() => clients.confluence.listSpaces()),
  ]);
  return { ok: true, jira, confluence };
}

async function readable({ ideaId }: IdeaRequest) {
  const idea = await store.getIdea(ideaId);
  if (!idea) throw new AppError("NOT_FOUND", "Idea not found.");
  const issue = await createClients().jira.getIssue(idea.jiraKey);
  if (!issue.ok) throw new AppError(issue.code === "UNAVAILABLE" ? "NOT_FOUND" : issue.code, issue.message,
    undefined, issue.retryAfterSeconds);
  return idea;
}

function onIdea<T extends IdeaRequest, R>(fn: (payload: T, actor: string) => R) {
  return safe(async (payload: T, actor) => {
    await readable(payload);
    return fn(payload, actor);
  });
}

async function metadata(ideaId: string) {
  const [proposal, decision] = await Promise.all([store.getProposalByIdea(ideaId), store.getDecision(ideaId)]);
  return { proposal: proposal && !("needsBriefRebuild" in proposal) ? proposal : undefined, decision };
}

async function getIdeas({ projectKey, tab }: GetIdeasRequest): Promise<GetIdeasResponse> {
  const { items, errors } = await store.listIdeasByProject(projectKey);
  const result: GetIdeasResponse = {
    ideas: [], totalCount: 0, snoozedCount: 0, lastScanAt: await store.getScanLast(projectKey),
    errors: errors.map(e => e.recordId + " " + e.message),
  };
  const now = Date.now();
  const jira = createClients().jira;
  // Storage is shared by the installation. Apply Jira issue visibility before exposing titles.
  for (let offset = 0; offset < items.length; offset += 50) {
    const batch = items.slice(offset, offset + 50);
    const visible = await jira.searchIssues({ kind: "blockers", keys: batch.map(i => i.jiraKey) });
    if (!visible.ok) {
      result.errors.push({ source: "jira", code: visible.code, message: visible.message,
        retryAfterSeconds: visible.retryAfterSeconds });
      continue;
    }
    const keys = new Set(visible.data.map(i => i.key));
    for (const idea of batch) {
      if (!keys.has(idea.jiraKey)) continue;
      try {
        const { proposal, decision } = await metadata(idea.id);
        const item = buildIdeaListItem(idea, proposal, decision, now);
        result.totalCount++;
        if (item.visibility === "snoozed") result.snoozedCount++;
        const include = tab === "dismissed" ? item.visibility === "dismissed"
          : tab === "all" ? idea.status === "dormant" && item.visibility !== "dismissed"
          : item.visibility === "visible" && (
            (tab === "worth" && item.stamp === "WORTH REOPENING") ||
            (tab === "human" && item.stamp === "NEEDS A HUMAN REVIEW"));
        if (include) result.ideas.push(item);
      } catch {
        result.errors.push("Could not load decisions or proposals for " + idea.jiraKey);
      }
    }
  }
  if (tab === "worth") {
    result.ideas.sort((a, b) => (b.score?.value ?? 0) - (a.score?.value ?? 0) ||
      a.jiraKey.localeCompare(b.jiraKey));
  }
  return result;
}

async function getIdeaDetail(payload: IdeaRequest): Promise<GetIdeaDetailResponse> {
  const stored = await readable(payload);
  const { proposal: latest, decision } = await metadata(stored.id);
  const now = Date.now();
  const idea = withCurrentDecision(stored, decision, now);
  const diff = buildDiffCard(idea, now);
  const ev = idea.evaluation;
  const proposal = latest && (latest.state === "created" || latest.id === proposalId(idea)) ? latest : undefined;
  return {
    idea, proposal, decision, diff, thenNow: diff.rows, freshness: freshness(idea, now),
    visibility: visibility(idea, decision, now),
    suggestedNextStep: ev?.score.pass ? buildBrief(idea, ev.score, now).proposedNextStep.text : undefined,
    breakdown: ev ? buildBreakdown(ev.score, idea, ev.signals, now) : null,
    evidence: ev?.signals.map(s => s.sourceRef) ?? [],
  };
}

const resolver = new Resolver();
resolver.define("healthCheck", safe(healthCheck));
resolver.define("getSettings", safe(getSettings));
resolver.define("saveSettings", safe(saveSettings));
resolver.define("listProjects", safe(() => createClients().jira.listProjects()));
resolver.define("listIssueTypes", safe(({ projectKey }: ProjectRequest) => createClients().jira.listIssueTypes(projectKey)));
resolver.define("listLinkTypes", safe(() => createClients().jira.listLinkTypes()));
resolver.define("listSpaces", safe((p: ListSpacesRequest) => createClients().confluence.listSpaces(p?.query, p?.cursor)));
resolver.define("runAnalysis", safe((p: ProjectRequest, _, installation) => runAnalysis(p, installation)));
resolver.define("getIdeas", safe(getIdeas));
resolver.define("getIdeaDetail", safe(getIdeaDetail));
resolver.define("createProposal", onIdea((p: IdeaRequest) => createProposal(p)));
resolver.define("updateBriefNextStep", safe(async (p: UpdateBriefNextStepRequest) => {
  const draft = await store.getProposal(p.proposalId);
  if (draft) await readable(draft);
  return updateBriefNextStep(p);
}));
resolver.define("dismissProposal", onIdea(dismissProposal));
resolver.define("dismissIdea", onIdea(dismissIdea));
resolver.define("snoozeIdea", onIdea(snoozeIdea));
resolver.define("restoreIdea", onIdea(restoreIdea));
resolver.define("createFollowUp", safe((p: Parameters<typeof createFollowUp>[0], _, installation) =>
  createFollowUp(p, { installation })));
resolver.define("retryFollowUpLink", safe((p: Parameters<typeof retryFollowUpLink>[0], _, installation) =>
  retryFollowUpLink(p, { installation })));
resolver.define("seedDemo", safe(seedHandler));
resolver.define("clearDemo", safe(clearHandler));
export const handler = resolver.getDefinitions();
