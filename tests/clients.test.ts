import { beforeEach, expect, it, vi } from "vitest";
import { buildJql, createClients } from "../src/integrations/jira.client";

const forge = vi.hoisted(() => {
  const jira = vi.fn();
  const wiki = vi.fn();
  const asUser = vi.fn(() => ({ requestJira: jira, requestConfluence: wiki }));
  const route = vi.fn((strings: TemplateStringsArray, ...args: (string | URLSearchParams)[]) =>
    strings.reduce((path, literal, i) => path + (i === 0 ? "" :
      args[i - 1] instanceof URLSearchParams ? String(args[i - 1]) : encodeURIComponent(String(args[i - 1]))) + literal, ""));
  return { jira, wiki, route, asUser };
});

vi.mock("@forge/api", () => ({ default: { asUser: forge.asUser }, route: forge.route }));

const wait = vi.fn(async (_ms: number) => {});
const response = (status: number, body?: unknown, retry?: string) => ({
  ok: status >= 200 && status < 300, status, json: vi.fn(async () => body),
  headers: { get: (name: string) => name.toLowerCase() === "retry-after" ? retry ?? null : null },
});
const issue = { key: "DEMO-1", id: "1", fields: { summary: "Offline mode" } };
const create = { fields: { project: { key: "DEMO" }, issuetype: { id: "1" }, summary: "Review" } };
const current = { kind: "current", projectKey: "DEMO" } as const;
beforeEach(() => {
  forge.jira.mockReset();
  forge.wiki.mockReset();
  vi.clearAllMocks();
});

it("constructs only the four permitted JQL shapes", () => {
  const parts = { kind: "dormant", projectKey: "DEMO", dormantDays: 42, includeMarkedIdeas: true } as const;
  expect(buildJql(parts)).toBe('project = "DEMO" AND (labels = "second-spark-dormant" OR (statusCategory = Done AND updated <= -42d)) ORDER BY updated DESC');
  expect(buildJql({ ...parts, includeMarkedIdeas: false }))
    .toBe('project = "DEMO" AND statusCategory = Done AND updated <= -42d ORDER BY updated DESC');
  expect(buildJql(current)).toBe('project = "DEMO" AND updated >= -30d ORDER BY updated DESC');
  expect(buildJql({ kind: "blockers", keys: ["SP-1", "SP-2"] })).toBe("key in (SP-1, SP-2)");
  expect(buildJql({ kind: "duplicate", projectKey: "DEMO", proposalId: "p-idea-123-abcd" }))
    .toBe('project = "DEMO" AND labels = "spark-proposal-p-idea-123-abcd"');
});

it("rejects unsafe keys before building a route or accessing either API", async () => {
  const { jira, confluence } = createClients(wait);
  const bad = 'DEMO-1" OR 1=1';
  const results = await Promise.all([
    jira.getIssue(bad), jira.getChangelog(bad), jira.listComponents(bad), jira.deleteIssue(bad),
    jira.searchIssues({ kind: "blockers", keys: ["DEMO-2", bad] }),
    jira.searchIssues({ kind: "duplicate", projectKey: "DEMO", proposalId: bad }),
    jira.searchIssues({ ...current, projectKey: bad }),
    jira.searchIssues({ kind: "dormant", projectKey: "DEMO", dormantDays: -1, includeMarkedIdeas: true }),
    jira.createLink({ type: { name: "Links" }, inwardIssue: issue, outwardIssue: { key: bad } }),
    jira.getMyPermissions("DEMO", ["CREATE_ISSUES&bad"]), jira.transitionIssue("DEMO-1", "../2"),
    confluence.listSpacePages("12?bad"), confluence.listSpacePages("1".repeat(21)),
  ]);
  for (const result of results) expect(result).toMatchObject({ ok: false, code: "VALIDATION" });
  expect(forge.route).not.toHaveBeenCalled();
  expect(forge.asUser).not.toHaveBeenCalled();
});

it("paginates POST searches with opaque tokens, fields and a hard three-page cap", async () => {
  const { jira } = createClients(wait);
  for (const nextPageToken of ["a+/=", "b", "c"]) {
    forge.jira.mockResolvedValueOnce(response(200, { issues: [issue], nextPageToken }));
  }
  const result = await jira.searchIssues(current);
  expect(result).toMatchObject({ ok: true, truncated: true, nextCursor: "c", data: [issue, issue, issue] });
  expect(forge.jira).toHaveBeenCalledTimes(3);
  expect(forge.asUser).toHaveBeenCalledTimes(3);
  for (const [i, [url, init]] of forge.jira.mock.calls.entries()) {
    expect(url).toBe("/rest/api/3/search/jql");
    expect(init.method).toBe("POST");
    const body = JSON.parse(init.body);
    expect(body.nextPageToken).toBe([undefined, "a+/=", "b"][i]);
    expect(body.maxResults).toBe(50);
    expect(body.fields).toEqual(["summary", "description", "labels", "project", "status", "created", "updated",
      "resolutiondate", "assignee", "creator", "issuetype", "components", "issuelinks", "resolution"]);
  }
  expect(await jira.getSourceSummary("DEMO-1")).toEqual({ ok: true, data: "Offline mode" });
  expect(forge.jira).toHaveBeenCalledTimes(3);
  forge.jira.mockResolvedValueOnce(response(404));
  expect(await createClients(wait).jira.getSourceSummary("DEMO-1")).toMatchObject({ code: "UNAVAILABLE" });
});

it("retries GET and safe search only, honoring Retry-After and exponential backoff", async () => {
  const { jira } = createClients(wait);
  forge.jira.mockResolvedValueOnce(response(503)).mockResolvedValueOnce(response(429, {}, "3"))
    .mockResolvedValueOnce(response(200, issue));
  expect(await jira.getIssue("DEMO-1")).toEqual({ ok: true, data: issue });
  expect(wait.mock.calls).toEqual([[250], [3000]]);
  forge.jira.mockResolvedValueOnce(response(502)).mockResolvedValueOnce(response(200, { issues: [] }));
  expect(await jira.searchIssues(current)).toEqual({ ok: true, data: [] });
  expect(forge.jira).toHaveBeenCalledTimes(5);
});

it("never retries create, link, transition or delete even after network errors", async () => {
  const { jira } = createClients(wait);
  forge.jira.mockResolvedValueOnce(response(503)).mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(response(429, {}, "8")).mockResolvedValueOnce(response(500));
  expect(await jira.createIssue(create)).toMatchObject({ code: "UPSTREAM" });
  expect(await jira.createLink({ type: { name: "Relates" }, inwardIssue: issue, outwardIssue: { key: "DEMO-2" } }))
    .toMatchObject({ code: "NETWORK" });
  expect(await jira.transitionIssue("DEMO-1", "21")).toMatchObject({ code: "RATE_LIMITED", retryAfterSeconds: 8 });
  expect(await jira.deleteIssue("DEMO-1")).toMatchObject({ code: "UPSTREAM" });
  expect(forge.jira.mock.calls.map(([, options]) => options.method)).toEqual(["POST", "POST", "POST", "DELETE"]);
  expect(wait).not.toHaveBeenCalled();
});

it.each([[400, "VALIDATION"], [401, "INSTALL_REQUIRED"], [403, "FORBIDDEN"], [404, "UNAVAILABLE"]] as const)
  ("returns %s as a typed optional-read failure", async (status, code) => {
    forge.jira.mockResolvedValue(response(status));
    expect(await createClients(wait).jira.getChangelog("DEMO-1")).toMatchObject({ ok: false, status, code });
    expect(forge.jira).toHaveBeenCalledTimes(1);
  });

it("keeps previous pages on a bounded network failure and distinguishes empty history", async () => {
  const { jira } = createClients(wait);
  const event = { created: "2026-12-19T09:00:00Z", items: [{ field: "status" }],
    author: { accountId: "123", displayName: "Sam" } };
  forge.jira.mockResolvedValueOnce(response(200, { values: [] }))
    .mockResolvedValueOnce(response(200, { values: [event], total: 2 })).mockRejectedValue(new Error("offline"));
  expect(await jira.getChangelog("DEMO-1")).toEqual({ ok: true, data: [] });
  expect(await jira.getChangelog("DEMO-2")).toMatchObject({ ok: false, code: "NETWORK", partial: [event] });
  expect(forge.jira.mock.calls[2][0]).toBe("/rest/api/3/issue/DEMO-2/changelog?maxResults=50&startAt=1");
  expect(forge.jira).toHaveBeenCalledTimes(5);
  expect(wait.mock.calls).toEqual([[250], [500]]);
});

it("reads both create metadata shapes and only symmetric links", async () => {
  const { jira } = createClients(wait);
  const types = [{ id: "1", name: "Task" }];
  for (const name of ["issueTypes", "values"]) {
    forge.jira.mockResolvedValueOnce(response(200, { [name]: types }));
    expect(await jira.listIssueTypes("DEMO")).toEqual({ ok: true, data: types });
  }
  const symmetric = { name: "Relates", inward: "relates to", outward: "relates to" };
  forge.jira.mockResolvedValueOnce(response(200, { issueLinkTypes: [symmetric,
    { name: "Blocks", inward: "blocked by", outward: "blocks" }] }));
  expect(await jira.listLinkTypes()).toEqual({ ok: true, data: [symmetric] });
});

it("maps Jira request paths and successful JSON and empty responses", async () => {
  const { jira } = createClients(wait);
  const reply = (data: unknown) => forge.jira.mockResolvedValueOnce(response(200, data));
  reply({ values: [{ key: "DEMO" }] });
  reply({ permissions: { CREATE_ISSUES: { havePermission: true } } });
  reply({ values: [{ name: "API" }] });
  reply({ fields: { issuelinks: [] } });
  reply({ transitions: [{ id: "3", to: { statusCategory: { key: "done" } } }] });
  reply({ id: "2", key: "DEMO-2" });
  const empty = response(204);
  forge.jira.mockResolvedValue(empty);
  const results = [
    await jira.listProjects(), await jira.getMyPermissions("DEMO", ["CREATE_ISSUES"]),
    await jira.listComponents("DEMO"), await jira.getIssueLinks("DEMO-1"),
    await jira.getTransitions("DEMO-1"), await jira.createIssue(create),
    await jira.transitionIssue("DEMO-1", "3"), await jira.deleteIssue("DEMO-1"),
  ];
  expect(results.every(result => result.ok)).toBe(true);
  expect(forge.jira.mock.calls.map(([url]) => url)).toEqual([
    "/rest/api/3/project/search?action=create&maxResults=50",
    "/rest/api/3/mypermissions?projectKey=DEMO&permissions=CREATE_ISSUES",
    "/rest/api/3/project/DEMO/component?maxResults=50",
    "/rest/api/3/issue/DEMO-1?fields=issuelinks",
    "/rest/api/3/issue/DEMO-1/transitions?expand=transitions.fields",
    "/rest/api/3/issue", "/rest/api/3/issue/DEMO-1/transitions", "/rest/api/3/issue/DEMO-1",
  ]);
  expect(empty.json).not.toHaveBeenCalled();
});

it("follows only the Confluence cursor and keeps raw macro text outside the source reference", async () => {
  const { confluence } = createClients(wait);
  const raw = '<ac:parameter ac:name="key">DEMO-2</ac:parameter> DEMO-3 DEMO-2';
  const page = {
    id: "20", title: "Plan", body: { storage: { value: raw } }, version: { createdAt: "2026-12-19T14:00:00Z" },
    _links: { webui: "/spaces/SP/pages/20" },
  };
  for (const token of ["a%2Bb", "b", "c"]) {
    forge.wiki.mockResolvedValueOnce(response(200, {
      results: [page], _links: { base: "https://example.org/wiki", next: "https://other.invalid/test?cursor=" + token },
    }));
  }
  const result = await confluence.listSpacePages("10");
  expect(result).toMatchObject({ ok: true, truncated: true, nextCursor: "c" });
  if (!result.ok) throw new Error("Unexpected failure");
  expect(result.data[0]).toEqual({ raw, keys: ["DEMO-2", "DEMO-3"], ref: {
    id: "20", product: "confluence", title: "Plan", updatedAt: page.version.createdAt,
    url: "https://example.org/wiki/spaces/SP/pages/20",
  } });
  expect(forge.wiki).toHaveBeenCalledTimes(3);
  expect(forge.wiki.mock.calls[1][0]).toBe("/wiki/api/v2/spaces/10/pages?limit=50&body-format=storage&cursor=a%2Bb");
  forge.wiki.mockResolvedValueOnce(response(404));
  expect(await confluence.listSpacePages("11")).toMatchObject({ ok: false, code: "UNAVAILABLE" });
});

it("bounds concurrent requests across both products and coalesces identical reads", async () => {
  const { jira, confluence } = createClients(wait);
  let active = 0, peak = 0;
  async function track(body: unknown) {
    peak = Math.max(++active, peak);
    await new Promise(resolve => setTimeout(resolve, 2));
    active--;
    return response(200, body);
  }
  forge.jira.mockImplementation(() => track(issue));
  forge.wiki.mockImplementation(() => track({ results: [{ id: "1", key: "OPS", name: "Operations" }] }));
  const results = await Promise.all([jira.getIssue("DEMO-1"), jira.getIssue("DEMO-1"),
    ...Array.from({ length: 7 }, () => confluence.listSpaces("ops"))]);
  expect(results.every(result => result.ok)).toBe(true);
  expect(peak).toBe(3);
  expect(forge.jira).toHaveBeenCalledTimes(1);
  expect(forge.wiki).toHaveBeenCalledTimes(7);
});

it("retains only the summary after a full Jira read completes", async () => {
  const { jira } = createClients(wait);
  forge.jira.mockResolvedValueOnce(response(200, issue)).mockResolvedValueOnce(response(403));
  await jira.getIssue("DEMO-1");
  expect(await jira.getSourceSummary("DEMO-1")).toEqual({ ok: true, data: "Offline mode" });
  expect(await jira.getIssue("DEMO-1")).toMatchObject({ ok: false, code: "FORBIDDEN" });
  expect(forge.jira).toHaveBeenCalledTimes(2);
});

it("rejects a nonfinal search page without its required token instead of claiming no results", async () => {
  const log = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    forge.jira.mockResolvedValueOnce(response(200, { issues: [], isLast: false }));
    expect(await createClients(wait).jira.searchIssues(current)).toMatchObject({ ok: false, code: "GUARD_FAILED" });
    expect(forge.jira).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledOnce();
  } finally {
    log.mockRestore();
  }
});

it("returns RATE_LIMITED after two retries without treating a failed spaces query as empty", async () => {
  const { confluence } = createClients(wait);
  forge.wiki.mockResolvedValue(response(429, {}, "2"));
  expect(await confluence.listSpaces()).toMatchObject({ ok: false, code: "RATE_LIMITED", retryAfterSeconds: 2 });
  expect(wait.mock.calls).toEqual([[2000], [2000]]);
  expect(forge.wiki).toHaveBeenCalledTimes(3);
});
