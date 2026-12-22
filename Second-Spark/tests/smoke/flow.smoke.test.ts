import { memory } from "../fixtures/memory-kvs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { handler } from "../../src/index";
import { getProposalByIdea } from "../../src/storage/repository";
import type { JiraIssue, JiraIssueFields } from "../../src/types/jira";
import type { CreateLinkBody } from "../../src/integrations/jira.client";
import type { ResolverName, ResolverRequest } from "../../src/types/resolver-contracts";
import { NOW } from "../fixtures/demo-field-diagnostics";

// Mock only the Forge boundaries. Run the actual clients, guards, engine and repository.
const sdk = vi.hoisted(() => ({ jira: vi.fn(), wiki: vi.fn() }));
vi.mock("@forge/api", () => ({
  default: { asUser: () => ({ requestJira: sdk.jira, requestConfluence: sdk.wiki }) },
  route: (parts: TemplateStringsArray, ...values: unknown[]) => String.raw(parts, ...values),
}));

function call<K extends ResolverName>(functionKey: K, payload: ResolverRequest<K>) {
  return handler({ call: { functionKey, payload }, context: {} }, { principal: { accountId: "admin" } });
}

const response = (value: unknown, status = 200) => ({
  ok: status < 400, status, json: async () => structuredClone(value), headers: { get: () => null },
});
const projectKey = "DEMO";
const label = "second-spark-dormant";
const relates = { name: "Relates", inward: "relates to", outward: "relates to" };
const blocks = { name: "Blocks", inward: "is blocked by", outward: "blocks" };
const done = { name: "Done", statusCategory: { key: "done" } };
const active = { name: "In Progress", statusCategory: { key: "indeterminate" } };
const now = () => new Date().toISOString();
const issues = new Map<string, JiraIssue>();
const writes: string[] = [];
let allowLink = true;
let failLinkPost = false;

function search(jql: string) {
  const all = [...issues.values()];
  if (jql.startsWith("key in (")) return all.filter(i => jql.slice(8, -1).split(", ").includes(i.key!));
  const tag = jql.match(/AND labels = "([^"]+)"$/)?.[1];
  if (tag) return all.filter(i => i.fields?.labels?.includes(tag));
  if (jql.includes("statusCategory = Done")) return all.filter(i => i.fields?.labels?.includes(label));
  if (jql.includes("updated >= -30d")) return all;
  throw new Error("Unexpected JQL " + jql);
}

function jira(url: string, init: { method: string; body?: string }) {
  const path = url.split("?")[0].slice("/rest/api/3/".length);
  const body = init.body ? JSON.parse(init.body) : undefined;
  if (path === "mypermissions") return response({ permissions: Object.fromEntries(
    ["ADMINISTER_PROJECTS", "CREATE_ISSUES", "TRANSITION_ISSUES", "LINK_ISSUES"].map(name =>
      [name, { havePermission: name !== "LINK_ISSUES" || allowLink }])) });
  if (path === "project/search") return response({ values: [{ key: projectKey }] });
  if (path.endsWith("/issuetypes")) return response({ values: [{ id: "7", name: "Task" }] });
  if (path.endsWith("/component")) return response({ values: [{ id: "10", name: "field-app" }] });
  if (path === "issueLinkTypes") return response({ issueLinkTypes: [blocks, relates] });
  if (path === "search/jql") return response({ issues: search(body.jql), isLast: true });
  if (init.method !== "GET") writes.push(path);
  if (path === "issue") {
    const id = String(issues.size + 1);
    const key = projectKey + "-" + id;
    const fields: JiraIssueFields = { ...body.fields, issuetype: { id: "7", name: "Task" },
      created: now(), updated: now(), status: { name: "Open", statusCategory: { key: "new" } },
      components: body.fields.components?.map(() => ({ id: "10", name: "field-app" })) ?? [], issuelinks: [] };
    issues.set(key, { id, key, fields, self: "https://example.org/rest/api/3/issue/" + id });
    return response({ id, key }, 201);
  }
  if (path === "issueLink") {
    if (failLinkPost) return response({}, 403);
    const { type, inwardIssue, outwardIssue }: CreateLinkBody = body;
    issues.get(inwardIssue.key)!.fields!.issuelinks!.push({
      type: type.name === "Blocks" ? blocks : relates, inwardIssue: outwardIssue,
    });
    return response(null, 201);
  }
  const [, key, operation] = path.split("/");
  const issue = issues.get(key);
  if (!issue?.fields) throw new Error("Unexpected Jira request " + url);
  const fields = issue.fields;
  if (!operation && init.method === "GET") return response(issue);
  if (operation === "transitions" && init.method === "GET") return response({ transitions: [
    { id: "11", to: active }, { id: "12", to: done, fields: { resolution: {} } },
  ] });
  if (operation === "transitions") {
    fields.status = body.transition.id === "12" ? done : active;
    fields.updated = now();
    if (fields.status === done) {
      fields.resolutiondate = now();
      fields.resolution = body.fields.resolution;
    }
    return response(null, 204);
  }
  if (operation === "changelog") return response({ isLast: true, values: fields.resolutiondate ? [{
    author: { accountId: "admin", displayName: "Example Admin" }, created: fields.resolutiondate,
    items: [{ field: "status", toString: "Done" }, { field: "resolution", to: "1" }],
  }] : [] });
  throw new Error("Unexpected Jira request " + url);
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers().setSystemTime(NOW - 60000);
  memory.records.clear();
  memory.entities.clear();
  issues.clear();
  writes.length = 0;
  allowLink = true;
  failLinkPost = false;
  sdk.jira.mockImplementation(jira);
  sdk.wiki.mockImplementation(() => response({ results: [{
    id: "91", title: "Diagnostic packet", version: { createdAt: new Date(NOW - 1000).toISOString() },
    body: { storage: { value: "<p>DEMO-2 and DEMO-3. Private page body.</p>" } },
    _links: { webui: "/pages/91" },
  }] }));
});
afterEach(() => vi.useRealTimers());

it.each([true, false])("seeds, analyzes and confirms one durable follow-up (Confluence %s)", async full => {
  const settings = { projectKey, dormantDays: 90, followUp: { issueTypeId: "7", linkTypeName: "Relates" },
    ...(full && { confluenceSpaceId: "9" }) };
  expect(await call("saveSettings", { settings })).toMatchObject({ canEdit: true });
  for (const step of ["create", "park", "unblock", "current"] as const) {
    vi.advanceTimersByTime(5000);
    const pending = call("seedDemo", { step, projectKey, confirmProjectKey: projectKey });
    if (step === "unblock") await vi.advanceTimersByTimeAsync(1600);
    expect(await pending).toMatchObject({ ok: true, step });
  }
  expect(issues.size).toBe(7);
  vi.setSystemTime(NOW);
  const scan = await call("runAnalysis", { projectKey });
  expect(scan).toMatchObject({ ok: true, errors: [], integrations: { jira: "ok",
    confluence: full ? "ok" : "not_configured" } });
  expect(sdk.wiki).toHaveBeenCalledTimes(full ? 1 : 0);
  const id = { ideaId: "idea-1" } as const;
  const score = { mode: full ? "full" : "jira-only", value: full ? 90 : 82, pass: true };
  expect(await call("getIdeas", { projectKey, tab: "worth" })).toMatchObject({
    totalCount: 2, errors: [], ideas: [{ jiraKey: "DEMO-1", stamp: "WORTH REOPENING", score }],
  });
  const detail = await call("getIdeaDetail", id);
  expect(detail).toMatchObject({ idea: { demo: true, evaluation: { score } },
    diff: { summary: "2 of 2 blockers that were open when parked are now Done." } });
  expect(JSON.stringify(detail)).not.toContain("Private page body");
  expect(await call("createProposal", id)).toMatchObject({ state: "draft", score });
  const draft = await getProposalByIdea(id.ideaId);
  if (!draft || "needsBriefRebuild" in draft) throw new Error("Missing stored draft");
  const request = { proposalId: draft.id, confirm: true } as const;
  const original = structuredClone(issues.get("DEMO-1"));
  writes.length = 0;
  allowLink = false;
  expect(await call("createFollowUp", request)).toMatchObject({ code: "FORBIDDEN" });
  expect(writes).toEqual([]);
  allowLink = true;
  failLinkPost = full;
  const [first, doubleClick] = await Promise.all([call("createFollowUp", request), call("createFollowUp", request)]);
  expect(first).toMatchObject({ ok: true, issueKey: "DEMO-8", link: full ? "failed" : "linked" });
  expect(doubleClick).toMatchObject({ code: "IN_PROGRESS" });
  expect(await call("getIdeaDetail", id)).toMatchObject({ proposal: { state: "created", createdJiraIssueKey: "DEMO-8" } });
  failLinkPost = false;
  expect(await call("retryFollowUpLink", { proposalId: draft.id })).toMatchObject({ link: full ? "linked" : "already-linked" });
  expect(await call("createFollowUp", request)).toMatchObject({ issueKey: "DEMO-8", link: "already-linked" });
  expect(writes).toEqual(full ? ["issue", "issueLink", "issueLink"] : ["issue", "issueLink"]);
  expect(issues.size).toBe(8);
  expect(issues.get("DEMO-8")?.fields?.labels).toContain("spark-proposal-" + draft.id);
  expect(issues.get("DEMO-1")).toEqual(original);
});
