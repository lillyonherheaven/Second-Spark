import { beforeEach, expect, it, vi } from "vitest";
import { buildAdf } from "../src/engine/adf";
import { buildBrief } from "../src/engine/brief";
import { buildProposal } from "../src/engine/proposal-builder";
import { createFollowUp, retryFollowUpLink } from "../src/resolvers/followup.resolver";
import { assertValid, validateProposalWrite } from "../src/storage/schemas";
import type { RevivalProposal } from "../src/types/domain";
import type { CreateIssueBody, CreateLinkBody } from "../src/integrations/jira.client";
import { evaluated, NOW } from "./fixtures/demo-field-diagnostics";

const sdk = vi.hoisted(() => ({ request: vi.fn(), save: vi.fn(), get: vi.fn() }));
vi.mock("@forge/api", () => ({
  default: { asUser: () => ({ requestJira: sdk.request }) },
  route: (strings: TemplateStringsArray, ...args: unknown[]) =>
    strings.reduce((url, literal, i) => url + (i ? String(args[i - 1]) : "") + literal, ""),
}));
vi.mock("../src/storage/repository", () => ({
  getProposal: sdk.get, saveProposal: sdk.save, LOCK_SUPPORTED: false,
  getIdea: async () => idea, getDecision: async () => undefined,
  getProjectSettings: async () => ({ followUp: { targetProjectKey: jira.target, issueTypeId: jira.issueTypeId } }),
}));

const idea = evaluated();
const score = idea.evaluation.score;
const draft = buildProposal(idea, buildBrief(idea, score, NOW), NOW);
const request = { proposalId: draft.id, confirm: true, assignToOwner: true } as const;
const wait = vi.fn(async (_ms: number) => {});
const options = { nowMs: NOW, wait };
const create = () => createFollowUp(request, options);
const follow = { key: "NEXT-9", id: "9" };
const symmetric = { name: "Relates", inward: "relates to", outward: "relates to" };
const response = (status: number, data: unknown = {}) => ({
  status, ok: status >= 200 && status < 300, json: async () => data, headers: { get: () => "3" },
});
let current: RevivalProposal;
function harness() {
  const h = {
    issueTypeId: "17", keys: idea.blockers.map(b => b.key), inward: "is blocked by", description: "",
    denied: "", open: false, matched: false, linked: false, symmetric: true, target: "NEXT", loseSave: false,
    invalidFields: { issuetype: "Invalid issue type" } as Record<string, string>,
    post: 201, link: 201, search: 200, creates: [] as CreateIssueBody[], links: [] as CreateLinkBody[],
  };
  sdk.request.mockImplementation(async (url: string, init: { body: string }) => {
    const path = url.split("?")[0].slice("/rest/api/3/".length);
    if (path === "mypermissions") return response(200, { permissions: {
      LINK_ISSUES: { havePermission: !h.denied || !url.includes(h.denied) },
      CREATE_ISSUES: { havePermission: true },
    } });
    if (path.endsWith("/issuetypes")) return response(200, { values: [
      { name: "Task", id: "8", subtask: true }, { name: "Bug", id: "1" }, { name: "Task", id: "13" },
    ] });
    if (path === "search/jql") return response(h.search, { issues: h.matched ? [follow] : [], isLast: true });
    if (path === "issue") {
      h.creates.push(JSON.parse(init.body));
      if (h.post === 0) throw new Error("timeout");
      return response(h.post, h.post === 400 ? { errors: h.invalidFields } : follow);
    }
    if (path === "issueLinkTypes") return response(200, { issueLinkTypes: h.symmetric ? [symmetric] : [] });
    if (path === "issueLink") {
      h.links.push(JSON.parse(init.body));
      if (h.link === 429 && h.links.length === 1) return response(429);
      if (h.link === 429) h.link = 201;
      h.linked = h.link === 201;
      return response(h.link, { errorMessages: ["Cannot link"] });
    }
    if (path === "issue/NEXT-9") return response(200, { fields: {
      issuelinks: h.linked ? [{ type: symmetric, inwardIssue: { key: idea.jiraKey } }] : [],
    } });
    if (path === "issue/" + idea.jiraKey) return response(200, {
      key: idea.jiraKey, fields: {
        description: h.description || null,
        issuelinks: h.keys.map(key => ({ type: { name: "Blocks", inward: h.inward, outward: "blocks" }, inwardIssue: { key } })),
      },
    });
    if (path.startsWith("issue/DEMO-")) return response(200, {
      key: path.slice(6), fields: { status: { statusCategory: { key: h.open ? "new" : "done" } } },
    });
    throw new Error("Unexpected call " + url);
  });
  return h;
}
let jira: ReturnType<typeof harness>;
beforeEach(() => {
  vi.clearAllMocks();
  current = structuredClone(draft);
  sdk.get.mockImplementation(async () => structuredClone(current));
  sdk.save.mockImplementation(async (value: RevivalProposal, expected: string) => {
    assertValid(validateProposalWrite, value);
    if (current.state !== expected) throw new Error("Conflict");
    if (value.state === "created" && jira.loseSave) throw new Error("Storage unavailable");
    current = structuredClone(value);
  });
  jira = harness();
});

it("requires literal confirmation before even loading a proposal", async () => {
  // @ts-expect-error Malformed bridge payload
  expect(await createFollowUp({ proposalId: draft.id })).toMatchObject({ code: "CONFIRMATION_REQUIRED" });
  expect(sdk.get).not.toHaveBeenCalled();
  expect(sdk.request).not.toHaveBeenCalled();
});

it.each(["projectKey", "issueTypeId", "linkTypeName", "summary", "briefHash"])(
  "refuses a changed %s after the user reviewed the draft", async field => {
    const reviewed = { projectKey: "NEXT", issueTypeId: "17", linkTypeName: "Relates",
      summary: "Revisit: " + draft.title, briefHash: draft.briefHash, [field]: "changed" };
    expect(await createFollowUp({ ...request, reviewed }, options)).toMatchObject({ ok: false, code: "EVIDENCE_CHANGED" });
    expect(sdk.save).not.toHaveBeenCalled();
    expect(jira.creates).toHaveLength(0);
  });

it("claims the draft once, then returns the same created issue and checks the link in either direction", async () => {
  const [first, second] = await Promise.all([create(), create()]);
  expect(first).toMatchObject({ ok: true, issueKey: follow.key, adopted: false, link: "linked",
    issueUrl: "https://second-spark.example.org/browse/NEXT-9" });
  expect(second).toMatchObject({ code: "IN_PROGRESS" });
  expect(await create()).toMatchObject({ issueKey: follow.key, link: "already-linked" });
  expect(jira.creates).toHaveLength(1);
  expect(jira.creates[0].fields).toMatchObject({
    project: { key: "NEXT" }, issuetype: { id: "17" }, summary: "Revisit: " + idea.title,
    labels: ["second-spark-followup", "spark-proposal-" + draft.id], assignee: { accountId: idea.ownerAccountId },
    description: buildAdf(draft.brief, score),
  });
  expect(jira.links).toEqual([{ type: { name: "Relates" }, inwardIssue: { key: follow.key }, outwardIssue: { key: idea.jiraKey } }]);
  expect(sdk.save.mock.calls[0]).toMatchObject([{ state: "creating", creatingAt: new Date(NOW).toISOString() }, "draft"]);
});

it("uses a conditional claim when independent workers both see an empty label search", async () => {
  const results = await Promise.all(["a", "b"].map(installation => createFollowUp(request, { ...options, installation })));
  expect(results.some(r => r.ok)).toBe(true);
  expect(jira.creates).toHaveLength(1);
});

it("adopts the target label and never creates a duplicate", async () => {
  jira.matched = true;
  expect(await create()).toMatchObject({ ok: true, adopted: true, issueKey: follow.key });
  expect(jira.creates).toHaveLength(0);
  const search = sdk.request.mock.calls.find(([path]) => path.includes("search/jql"));
  expect(JSON.parse(search![1].body).jql).toBe('project = "NEXT" AND labels = "spark-proposal-' + draft.id + '"');
});

it.each([503, 0])("reconciles ambiguous POST status %i without reposting during indexing lag", async status => {
  jira.post = status;
  expect(await create()).toMatchObject({ code: "UNCERTAIN" });
  expect(current.state).toBe("creation_uncertain");
  sdk.request.mockClear();
  expect(await create()).toMatchObject({ code: "UNCERTAIN" });
  expect(sdk.request.mock.calls[0][0]).toContain("search/jql");
  jira.matched = true;
  expect(await create()).toMatchObject({ adopted: true, issueKey: follow.key });
  expect(jira.creates).toHaveLength(1);
});

it("does not take over a fresh claim or repost an expired claim", async () => {
  current = { ...draft, state: "creating", creatingAt: new Date(NOW - 59999).toISOString() };
  expect(await create()).toMatchObject({ code: "IN_PROGRESS" });
  current.creatingAt = new Date(NOW - 60000).toISOString();
  expect(await create()).toMatchObject({ code: "UNCERTAIN" });
  expect(jira.creates).toHaveLength(0);
});

it("recovers a lost save after a successful create even if the target setting changes", async () => {
  jira.loseSave = true;
  expect(await create()).toMatchObject({ code: "UNCERTAIN" });
  expect(current.state).toBe("creating");
  jira.loseSave = false;
  jira.target = "CHANGED";
  jira.matched = true;
  sdk.request.mockClear();
  expect(await createFollowUp(request, { ...options, nowMs: NOW + 60000 })).toMatchObject({
    ok: true, adopted: true, issueKey: follow.key,
  });
  expect(JSON.parse(sdk.request.mock.calls[0][1].body).jql).toContain('project = "NEXT"');
  expect(jira.creates).toHaveLength(1);
});

it.each(["NEXT", "DEMO"])("writes nothing if %s permissions are missing", async project => {
  jira.denied = project;
  expect(await create()).toMatchObject({ code: "FORBIDDEN" });
  expect(sdk.save).not.toHaveBeenCalled();
  expect(jira.creates).toHaveLength(0);
});

it("marks a draft stale if a blocker has reopened", async () => {
  jira.open = true;
  expect(await create()).toMatchObject({ code: "EVIDENCE_CHANGED" });
  expect(current.stale).toBe(true);
  expect(jira.creates).toHaveLength(0);
});

it("fails closed when duplicate search is unavailable", async () => {
  jira.search = 503;
  expect(await create()).toMatchObject({ code: "UPSTREAM" });
  expect(jira.creates).toHaveLength(0);
  expect(sdk.save).not.toHaveBeenCalled();
});

it("preserves field errors and allows a corrected request after a definitive rejection", async () => {
  jira.post = 400;
  jira.invalidFields = { assignee: "Cannot assign to this account" };
  expect(await create()).toMatchObject({ code: "VALIDATION", fieldErrors: jira.invalidFields });
  expect(current.state).toBe("accepted");
  jira.post = 201;
  expect(await createFollowUp({ ...request, assignToOwner: false }, options)).toMatchObject({ ok: true });
  expect(jira.creates[1].fields).not.toHaveProperty("assignee");
});

it.each([[400, "ISSUE_TYPE_INVALID"], [401, "FORBIDDEN"], [403, "FORBIDDEN"], [404, "NOT_FOUND"],
  [429, "RATE_LIMITED"]] as const)("handles definitive create failure %i", async (status, code) => {
  jira.post = status;
  expect(await create()).toMatchObject({ ok: false, code,
    ...(status === 400 && { fieldErrors: { issuetype: "Invalid issue type" } }),
    ...(status === 429 && { retryAfterSeconds: 3 }),
  });
  expect(current.state).toBe("accepted");
  expect(jira.creates).toHaveLength(1);
});

it.each([[400, "Cannot link"], [403, "Missing Link Issues permission"],
  [404, "Link type not found or issue linking is disabled"]] as const)("retains the issue after link error %i", async (status, linkError) => {
  jira.link = status;
  expect(await create()).toMatchObject({ ok: true, link: "failed", linkError, issueKey: follow.key });
  expect(current).toMatchObject({ state: "created", createdJiraIssueKey: follow.key, linkStatus: "failed" });
  jira.link = 201;
  expect(await retryFollowUpLink(request, options)).toEqual({ link: "linked" });
  expect(jira.creates).toHaveLength(1);
});

it("waits for Retry-After and retries a link only once", async () => {
  jira.link = 429;
  expect(await create()).toMatchObject({ link: "linked" });
  expect(wait).toHaveBeenCalledWith(3000);
  expect(jira.links).toHaveLength(2);
});

it("skips linking without a symmetric type", async () => {
  jira.symmetric = false;
  expect(await create()).toMatchObject({ ok: true, link: "skipped", linkError: expect.any(String) });
  expect(jira.links).toHaveLength(0);
});

it("builds bounded ADF with safe links, literal names and all five score contributions", () => {
  const brief = structuredClone(draft.brief);
  brief.problem.text = "<b>@alice</b>";
  brief.notVerified = Array.from({ length: 12 }, (_, i) => "unclear " + i);
  const doc = buildAdf(brief, score);
  expect(doc.content?.filter(n => n.type === "heading").map(n => n.content?.[0].text)).toEqual([
    "Problem", "Original blocker", "What changed", "Proposed next step", "Source links", "Evidence score", "Not verified",
  ]);
  const json = JSON.stringify(doc);
  expect(json).not.toMatch(/"mention"|<b>/);
  for (const text of ["@alice", "+2 more", "formula 2.0", '"link"', ...score.components.map(c => c.name + " " + c.contribution.toFixed(2))]) {
    expect(json).toContain(text);
  }
  brief.sourceLinks = Array(12).fill({ title: "x".repeat(1000), url: "https://example.org/" + "x".repeat(2000) });
  expect(JSON.stringify(buildAdf(brief, score)).length).toBeLessThan(8000);
});

it.each(["removed", "replaced", "added", "direction", "section"] as const)(
  "rejects %s blocker evidence before any POST", async change => {
    if (change === "removed") jira.keys.pop();
    if (change === "replaced") jira.keys[0] = "DEMO-9";
    if (change === "added") jira.keys.push("DEMO-9");
    if (change === "direction") jira.inward = "relates to";
    if (change === "section") jira.description = "Blocked by: " + jira.keys.pop();
    expect(await create()).toMatchObject({ ok: false, code: "EVIDENCE_CHANGED" });
    expect(current.stale).toBe(true);
    expect(sdk.request.mock.calls.every(([, init]) => init.method === "GET")).toBe(true);
  });

it("accepts reordered blocker links", async () => {
  jira.keys.reverse();
  expect(await create()).toMatchObject({ ok: true });
  expect(jira.creates).toHaveLength(1);
});

it("resolves the non-subtask Task by name when no type was saved", async () => {
  jira.issueTypeId = "";
  expect(await create()).toMatchObject({ ok: true });
  expect(jira.creates[0].fields.issuetype.id).toBe("13");
});

it("detects changes since drafting even if the latest analysis has the same resolved events", async () => {
  const revised = structuredClone(idea);
  revised.blockers[0].linkType = "Blocks";
  const revisedDraft = buildProposal(revised, draft.brief, NOW);
  expect(revisedDraft.id).toBe(draft.id);
  current = revisedDraft;
  expect(await create()).toMatchObject({ code: "EVIDENCE_CHANGED" });
  expect(jira.creates).toHaveLength(0);
});
