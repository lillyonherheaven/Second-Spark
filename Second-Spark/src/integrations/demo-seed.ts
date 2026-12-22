import { taskTypeId, validTypeId } from "../engine/settings";
import { DEMO_ROLES, SEED_STEPS, type DemoKeys, type DemoRole, type SeedProgress, type SeedStep } from "../types/domain";
import type {
  ClearDemoRequest, ClearDemoResponse, DemoErrorCode, SeedDemoRequest, SeedDemoResponse,
} from "../types/resolver-contracts";
import type { AdfNode, JiraIssue } from "../types/jira";
import type { JiraClient } from "./jira.client";
import type { Single, Wait } from "./response-guards";

type DemoJira = Pick<JiraClient, "listIssueTypes" | "getMyPermissions" | "searchIssues" | "listComponents" | "getIssue" |
  "createIssue" | "getIssueLinks" | "createLink" | "getTransitions" | "transitionIssue" | "deleteIssue">;
type DemoStore = Pick<typeof import("../storage/repository"), "getProjectSettings" | "getGlobalSettings" |
  "getSeedProgress" | "saveSeedProgress" | "deleteSeedProgress">;

export interface DemoDependencies {
  jira: DemoJira;
  store: DemoStore;
  accountId?: string;
  wait?: Wait;
}

const demoLabel = "second-spark-demo";
const roleLabel = (role: DemoRole) => demoLabel + "-" + role;
const titles: Record<DemoRole, string> = {
  idea: "Offline diagnostics for field technicians",
  "blocker-a": "Local data store for mobile app",
  "blocker-b": "Diagnostic content export format",
  control: "Offline mode for admin dashboard",
  "control-blocker": "Admin dashboard authorization policy",
  related: "Offline diagnostic packet for mobile field teams",
  unrelated: "Dashboard filter performance",
};
const dormant = "second-spark-dormant";
const labels: Record<DemoRole, string[]> = {
  idea: [dormant, "offline", "diagnostics"], "blocker-a": ["offline"], "blocker-b": ["diagnostics"],
  control: [dormant, "offline"], "control-blocker": [], related: ["offline", "diagnostics", "mobile"], unrelated: [],
};
const firstRoles: DemoRole[] = ["idea", "blocker-a", "blocker-b", "control", "control-blocker"];
const links: [DemoRole, DemoRole][] = [
  ["idea", "blocker-a"], ["idea", "blocker-b"], ["control", "control-blocker"],
];

function paragraph(text: string, heading = false): AdfNode {
  return {
    type: heading ? "heading" : "paragraph", ...(heading && { attrs: { level: 2 } }),
    content: [{ type: "text", text }],
  };
}

function description(role: DemoRole): AdfNode | undefined {
  let content: AdfNode[];
  if (role === "idea" || role === "control") {
    const main = role === "idea";
    content = [
      paragraph("Problem", true),
      paragraph(main ? "Field technicians cannot troubleshoot without a network connection."
        : "Administrators cannot inspect dashboard reports without connectivity."),
      paragraph("Proposed solution", true),
      paragraph(main ? "Save diagnostics locally and export them when the connection returns."
        : "Cache a read-only dashboard for offline viewing."),
      paragraph("Blocked by", true),
      paragraph(main ? titles["blocker-a"] + " and " + titles["blocker-b"] : titles["control-blocker"]),
    ];
  } else if (role === "related") {
    content = [paragraph("Build an offline-capable diagnostic packet so field technicians can continue troubleshooting when the network is unavailable.")];
  } else return;
  return { type: "doc", version: 1, content };
}

class DemoFailure extends Error {
  constructor(readonly code: DemoErrorCode, message: string, readonly retryAfterSeconds?: number) {
    super(message);
  }
}

function failure(error: unknown) {
  const e = error instanceof DemoFailure ? error : new DemoFailure("UPSTREAM", "Could not complete the demo operation.");
  return {
    ok: false as const, code: e.code, message: e.message,
    ...(e.code === "RATE_LIMITED" && { retryAfterSeconds: e.retryAfterSeconds ?? 60 }),
  };
}

function read<T>(result: Single<T>): T {
  if (result.ok) return result.data;
  const code = result.code === "FORBIDDEN" || result.code === "VALIDATION" || result.code === "RATE_LIMITED"
    ? result.code : "UPSTREAM";
  throw new DemoFailure(code, result.message, result.retryAfterSeconds);
}

export function canEdit(permissions: Record<string, { havePermission: boolean }>) {
  return permissions.ADMINISTER_PROJECTS?.havePermission === true || permissions.ADMINISTER?.havePermission === true;
}

async function authorize(request: ClearDemoRequest, deps: DemoDependencies, required: string[]) {
  const { accountId, jira } = deps;
  if (typeof request?.projectKey !== "string" || !/^[A-Z][A-Z0-9_]{1,9}$/.test(request.projectKey) ||
      request.projectKey !== request.confirmProjectKey) {
    throw new DemoFailure("VALIDATION", "Type the exact project key to confirm.");
  }
  if (!accountId) throw new DemoFailure("FORBIDDEN", "A signed-in administrator is required.");
  const { permissions } = read(await jira.getMyPermissions(request.projectKey,
    ["ADMINISTER_PROJECTS", "ADMINISTER", ...required]));
  if (!canEdit(permissions) || !required.every(key => permissions[key]?.havePermission === true)) {
    throw new DemoFailure("FORBIDDEN", "Administrator access and the required Jira permissions are needed.");
  }
  return accountId;
}

function inProject(key: string | undefined, project: string): key is string {
  return !!key && key.startsWith(project + "-") && /^[A-Z][A-Z0-9_]{1,9}-\d+$/.test(key);
}

function checkIssue(issue: JiraIssue, project: string, role?: DemoRole) {
  const tags = issue.fields?.labels ?? [];
  if (!inProject(issue.key, project) || issue.fields?.project?.key !== project || !tags.includes(demoLabel) ||
      (role && (!tags.includes(roleLabel(role)) ||
        DEMO_ROLES.some(other => other !== role && tags.includes(roleLabel(other)))))) {
    throw new DemoFailure("VALIDATION", "The issue no longer matches the confirmed demo project and labels.");
  }
  return issue.key;
}

async function search(jira: DemoJira, projectKey: string, role?: DemoRole) {
  const result = await jira.searchIssues({ kind: "demo", projectKey, role });
  if (result.ok && result.truncated) {
    throw new DemoFailure("VALIDATION", "The demo search exceeded the result limit.");
  }
  return read(result);
}

async function transition(jira: DemoJira, project: string, role: DemoRole, key: string,
  resolution?: "Won't Do" | "Done") {
  const issue = read(await jira.getIssue(key));
  if (checkIssue(issue, project, role) !== key) throw new DemoFailure("VALIDATION", "Unexpected issue key.");
  const status = issue.fields?.status;
  if (resolution ? status?.statusCategory?.key === "done" : status?.name === "In Progress") return;
  const available = read(await jira.getTransitions(key));
  const target = available.find(t => resolution ? t.to?.statusCategory?.key === "done"
    : t.to?.name === "In Progress" || (!t.to?.name && t.to?.statusCategory?.key === "indeterminate"));
  if (!target?.id) {
    if (!resolution) return;
    throw new DemoFailure("WORKFLOW_UNSUPPORTED", "No transition to Done is available for " + key + ".");
  }
  const field = target.fields?.resolution;
  if (resolution && field) {
    const match = field.allowedValues?.find(v => v.name === resolution);
    if (field.allowedValues?.length && !match) {
      throw new DemoFailure("WORKFLOW_UNSUPPORTED", "Resolution " + resolution + " is unavailable for " + key + ".");
    }
    read(await jira.transitionIssue(key, target.id, match?.id ? { id: match.id } : { name: resolution }));
  } else {
    read(await jira.transitionIssue(key, target.id));
  }
}

const following = { create: "park", park: "unblock", unblock: "current", current: "analyze" } as const;

export function demoSnippet(created?: DemoKeys) {
  if (!created?.["blocker-a"] || !created["blocker-b"] || !created.related) return;
  return "Offline field diagnostics uses " + created["blocker-a"] + " and " + created["blocker-b"] +
    ". Related mobile work: " + created.related + ".";
}

function success(step: SeedStep, created: DemoKeys, next: SeedStep | "analyze"): SeedDemoResponse {
  return {
    ok: true, step, created, next,
    ...(next === "analyze" && { confluenceSnippet: demoSnippet(created) }),
  };
}

export async function seedDemo(request: SeedDemoRequest, deps: DemoDependencies): Promise<SeedDemoResponse> {
  const step = request?.step;
  try {
    if (!SEED_STEPS.includes(step)) throw new DemoFailure("VALIDATION", "Unknown demo step.");
    const accountId = await authorize(request, deps, ["CREATE_ISSUES", "TRANSITION_ISSUES", "LINK_ISSUES"]);
    const { projectKey } = request;
    const { jira, store } = deps;
    const saved = await store.getSeedProgress(projectKey);
    const next = saved?.next ?? "create";
    const created: DemoKeys = { ...saved?.created };
    if (saved?.completed && (next !== "analyze" || step === "create")) {
      throw new DemoFailure("ALREADY_SEEDED", "This project already has a completed demo.");
    }
    if (next === "analyze" || SEED_STEPS.indexOf(step) < SEED_STEPS.indexOf(next)) {
      return success(step, created, next);
    }
    if (step !== next) throw new DemoFailure("VALIDATION", "Complete the " + next + " step first.");

    let component = saved?.component;
    let pendingRole = saved?.pendingRole;
    async function checkpoint(followingStep: SeedProgress["next"] = step) {
      await store.saveSeedProgress({
        projectKey, created: { ...created }, createdIssueKeys: Object.values(created),
        next: followingStep, completed: followingStep === "analyze", updatedAt: new Date().toISOString(),
        ...(component !== undefined && { component }), ...(pendingRole && { pendingRole }),
      });
    }

    function key(role: DemoRole) {
      const value = created[role];
      if (!inProject(value, projectKey)) throw new DemoFailure("VALIDATION", "Missing demo role: " + role);
      return value;
    }

    let issueTypeId: string | undefined;
    if (step === "create" || step === "current") {
      const settings = await store.getProjectSettings(projectKey) ?? await store.getGlobalSettings();
      issueTypeId = settings?.followUp?.issueTypeId;
      if (!issueTypeId) issueTypeId = taskTypeId(read(await jira.listIssueTypes(projectKey)));
      if (!validTypeId(issueTypeId)) {
        throw new DemoFailure("VALIDATION", "Configure the follow-up issue type first.");
      }
      if (component === undefined) {
        const first = read(await jira.listComponents(projectKey))[0];
        component = first?.id ? { id: first.id } : first?.name ? { name: first.name } : null;
      }
    }

    async function ensure(role: DemoRole) {
      if (created[role]) return key(role);
      const found = await search(jira, projectKey, role);
      if (found.length > 1) throw new DemoFailure("ALREADY_SEEDED", "Multiple issues have the role " + role + ".");
      let issueKey: string;
      if (found.length) {
        issueKey = checkIssue(found[0], projectKey, role);
      } else {
        // A lost POST response may precede Jira indexing. Never repeat an uncertain create.
        if (pendingRole) throw new DemoFailure("UPSTREAM", "Awaiting Jira confirmation for " + pendingRole + ".");
        if (!issueTypeId) throw new DemoFailure("VALIDATION", "Missing follow-up issue type.");
        const body = description(role);
        const withComponent = ["idea", "blocker-a", "blocker-b", "related"].includes(role);
        pendingRole = role;
        await checkpoint();
        const result = await jira.createIssue({ fields: {
          project: { key: projectKey }, issuetype: { id: issueTypeId }, summary: titles[role],
          labels: [demoLabel, roleLabel(role), ...labels[role]],
          ...(body && { description: body }),
          ...(withComponent && component && { components: [component] }),
          ...((role === "idea" || role === "control") && { assignee: { accountId } }),
        } });
        if (!result.ok && [400, 401, 403, 404, 429].includes(result.status ?? 0)) {
          pendingRole = undefined;
          await checkpoint();
        }
        issueKey = read(result).key;
      }
      if (!inProject(issueKey, projectKey) || Object.values(created).includes(issueKey)) {
        throw new DemoFailure("VALIDATION", "Unexpected or duplicate demo issue key.");
      }
      created[role] = issueKey;
      pendingRole = undefined;
      await checkpoint();
      return issueKey;
    }

    switch (step) {
      case "create":
        for (const role of firstRoles) await ensure(role);
        for (const [idea, blocker] of links) {
          const inward = key(idea), outward = key(blocker);
          const existing = read(await jira.getIssueLinks(inward));
          if (!existing.some(link => link.type?.name === "Blocks" && link.inwardIssue?.key === outward)) {
            read(await jira.createLink({
              type: { name: "Blocks" }, inwardIssue: { key: inward }, outwardIssue: { key: outward },
            }));
          }
        }
        break;
      case "park":
        await transition(jira, projectKey, "idea", key("idea"), "Won't Do");
        await transition(jira, projectKey, "control", key("control"), "Won't Do");
        break;
      case "unblock": {
        const wait = deps.wait ?? (ms => new Promise<void>(resolve => setTimeout(resolve, ms)));
        await wait(1500);
        for (const role of ["blocker-a", "blocker-b"] as const) {
          await transition(jira, projectKey, role, key(role), "Done");
        }
        break;
      }
      case "current":
        await transition(jira, projectKey, "related", await ensure("related"));
        await ensure("unrelated");
        break;
    }
    await checkpoint(following[step]);
    return success(step, created, following[step]);
  } catch (error) {
    return { ...failure(error), step };
  }
}

export async function clearDemo(request: ClearDemoRequest, deps: DemoDependencies): Promise<ClearDemoResponse> {
  try {
    await authorize(request, deps, ["DELETE_ISSUES"]);
    const { projectKey } = request;
    const matches = await search(deps.jira, projectKey);
    if (matches.length > 20) throw new DemoFailure("VALIDATION", "More than 20 demo issues match. Nothing deleted.");
    const keys = new Set(matches.map(issue => checkIssue(issue, projectKey)));
    let deleted = 0;
    for (const key of keys) {
      // Search results can be stale after a label change or project move.
      const current = read(await deps.jira.getIssue(key));
      if (checkIssue(current, projectKey) !== key) throw new DemoFailure("VALIDATION", "Unexpected issue key.");
      read(await deps.jira.deleteIssue(key));
      deleted++;
    }
    await deps.store.deleteSeedProgress(projectKey);
    return { ok: true, deleted };
  } catch (error) {
    return failure(error);
  }
}
