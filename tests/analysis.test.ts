import { expect, it, vi } from "vitest";
import { buildIdeaListItem } from "../src/engine/proposal-builder";
import { runAnalysisCore } from "../src/resolvers/analysis.resolver";
import { handler } from "../src/index";
import type { AnalysisStore, Clients } from "../src/resolvers/analysis.steps";
import { validateIdeaWrite } from "../src/storage/schemas";
import type { StoredSnapshot } from "../src/storage/repository";
import type { Idea, IdeaDecision, ProjectSettings } from "../src/types/domain";
import type { JiraIssue, JiraIssueFields } from "../src/types/jira";
import { NOW } from "./fixtures/demo-field-diagnostics";

const sdk = vi.hoisted(() => ({ request: vi.fn(), write: vi.fn(), transaction: vi.fn(),
  records: new Map<string, unknown>() }));
vi.mock("@forge/api", () => ({
  default: { asUser: () => ({ requestJira: sdk.request }) },
  route: (strings: TemplateStringsArray, ...args: unknown[]) =>
    strings.reduce((path, literal, i) => path + (i ? String(args[i - 1]) : "") + literal, ""),
}));
vi.mock("@forge/kvs", () => ({
  Sort: { DESC: "DESC" }, Filter: class { and() { return this; } },
  FilterConditions: { notExists: () => ({}) },
  kvs: {
    get: async (key: string) => sdk.records.get(key),
    set: async (key: string, data: unknown) => {
      const value = sdk.records.get(key);
      sdk.records.set(key, data);
      return value === undefined ? undefined : { key, value };
    },
    entity: () => ({
      get: async () => undefined, set: sdk.write,
      query: () => ({ index: () => ({
        sort() { return this; }, limit() { return this; }, getMany: async () => ({ results: [] }),
      }) }),
    }),
    transact: () => ({ set: sdk.transaction.mockReturnValue({ execute: async () => {} }) }),
  },
}));

const ago = (days: number) => new Date(NOW - days * 86400000).toISOString();
const ok = <T>(data: T) => ({ ok: true as const, data });
const denied = { ok: false as const, code: "FORBIDDEN" as const, message: "Access denied." };
const done = { name: "Done", statusCategory: { key: "done" } };
const open = { name: "Open", statusCategory: { key: "new" } };

function issue(n: number, fields: JiraIssueFields = {}): JiraIssue {
  return {
    id: String(n), key: "DEMO-" + n, self: "https://example.org/rest/api/3/issue/" + n,
    fields: {
      summary: "Issue " + n, project: { key: "DEMO" }, status: open, labels: [],
      created: ago(20), updated: ago(1), ...fields,
    },
  };
}

function dormant(n: number, blocker: number) {
  return issue(n, {
    summary: "Offline field diagnostics", status: done, resolutiondate: ago(6),
    labels: ["second-spark-dormant", "second-spark-demo", "offline", "diagnostics"],
    components: [{ name: "Field-App" }], assignee: { accountId: "owner" },
    description: "Problem: No local storage\nSolution: Cache data\nBlocked by: DEMO-" + blocker,
  });
}

function page(id: string, keys: string[], days = 1) {
  return {
    raw: "Confidential source document " + keys.join(" "), keys,
    ref: { product: "confluence" as const, id, updatedAt: ago(days), title: "Roadmap",
      url: "https://example.org/wiki/pages/" + id },
  };
}

function mockRun(overrides: Partial<ProjectSettings> = {}) {
  const parked = [dormant(1, 2), dormant(6, 7)];
  const blockers = [issue(2, { status: done, resolutiondate: ago(2), labels: ["offline"] }), issue(7)];
  const current = [
    issue(4, { summary: "Offline field kit", created: ago(3), labels: ["offline", "diagnostics", "mobile"] }),
    issue(5, { summary: "Dashboard filter performance" }),
    issue(8, { summary: "Field diagnostics checklist" }),
    issue(9, { summary: "Offline field diagnostics", updated: ago(31), created: ago(35) }),
  ];
  const ideas = new Map<string, Idea>();
  const snapshots = new Map<string, StoredSnapshot>();
  const scans = new Map<string, string>();
  const decisions = new Map<string, IdeaDecision>();
  const store = {
    getProjectSettings: vi.fn(async () => ({ projectKey: "DEMO", dormantDays: 30, ...overrides })),
    getGlobalSettings: vi.fn(async () => undefined),
    getScanLast: vi.fn(async (key: string) => scans.get(key)),
    saveScanLast: vi.fn(async (key: string, at: string) => { scans.set(key, at); }),
    getIdea: vi.fn(async (id: string) => structuredClone(ideas.get(id))),
    saveIdea: vi.fn(async (record: Idea) => {
      if (!validateIdeaWrite(record)) throw new Error(JSON.stringify(validateIdeaWrite.errors));
      ideas.set(record.id, structuredClone(record));
    }),
    getDecision: vi.fn(async (id: string) => decisions.get(id)),
    latestSnapshot: vi.fn(async (id: string) => snapshots.get(id)),
    appendSnapshot: vi.fn(async (snapshot: StoredSnapshot) => {
      snapshots.set(snapshot.ideaId, snapshot);
      return "snapshot";
    }),
  } satisfies AnalysisStore;
  const jira = {
    searchIssues: vi.fn<Clients["jira"]["searchIssues"]>(async parts => {
      if (parts.kind === "dormant") return ok(parked);
      if (parts.kind === "current") return ok(current);
      if (parts.kind === "blockers") return ok(blockers.filter(b => parts.keys.includes(b.key!)));
      throw new Error("Unexpected search");
    }),
    getChangelog: vi.fn<Clients["jira"]["getChangelog"]>(async key => {
      if (key !== "DEMO-2") return ok([]);
      return ok([{ created: ago(2), author: { accountId: "123", displayName: "Ali" },
        items: [{ field: "status", toString: "Done" }] }]);
    }),
  };
  const confluence = {
    listSpaces: vi.fn<Clients["confluence"]["listSpaces"]>(async () => ok([{ id: "10", key: "DOC", name: "Docs" }])),
    listSpacePages: vi.fn<Clients["confluence"]["listSpacePages"]>(async () =>
      ok([page("a", ["DEMO-2", "DEMO-4"]), page("b", ["DEMO-10"]), page("c", ["DEMO-1"], 6),
        page("d", ["DEMO-7"])])),
  };
  const run = (nowMs = NOW, projectKey = "DEMO") =>
    runAnalysisCore({ nowMs, projectKey }, { jira, confluence, store });
  return { run, store, jira, confluence, parked, blockers, current, snapshots, ideas, scans, decisions };
}

it("scans Jira, separates lexical suggestions from structured evidence and excludes stale work", async () => {
  const h = mockRun();
  const result = await h.run();
  expect(result).toMatchObject({ ok: true, errors: [], integrations: { jira: "ok", confluence: "not_configured" } });
  expect(h.confluence.listSpacePages).not.toHaveBeenCalled();
  expect(h.jira.searchIssues.mock.calls.map(([parts]) => parts)).toEqual([
    { kind: "dormant", projectKey: "DEMO", dormantDays: 30, includeMarkedIdeas: true },
    { kind: "current", projectKey: "DEMO" }, { kind: "blockers", keys: ["DEMO-2", "DEMO-7"] },
  ]);
  const [main, control] = result.ideas;
  expect(main.demo).toBe(true);
  expect(main.evaluation?.score).toMatchObject({ mode: "jira-only", pass: true, generatedAt: ago(0) });
  expect(control.evaluation?.score).toMatchObject({ pass: false, gates: { G2: false } });
  expect(main.evaluation?.currentRelated.map(r => r.ref.key)).toEqual(["DEMO-4"]);
  expect(main.relatedCandidates?.map(ref => ref.key)).toEqual(
    result.candidates.filter(candidate => candidate.ideaId === main.id).map(candidate => candidate.key));
  expect(result.candidates.map(c => c.key)).toContain("DEMO-8");
  expect(result.candidates.every(c => c.label === "Related by shared terms (not proof)" &&
    !["DEMO-5", "DEMO-9"].includes(c.key))).toBe(true);
  expect(h.scans.get("DEMO")).toBe(ago(0));
  expect(h.ideas.get(main.id)).toEqual(main);
});

it("reuses unchanged snapshots and saved resolution authors and observes an open-to-Done change", async () => {
  const h = mockRun();
  await h.run();
  const second = await h.run(NOW + 60000);
  expect(h.store.appendSnapshot).toHaveBeenCalledTimes(2);
  expect(h.jira.getChangelog.mock.calls.filter(([key]) => key === "DEMO-2")).toHaveLength(1);
  expect(second.ideas[0].blockers[0].resolvedBy?.displayName).toBe("Ali");
  h.blockers[1] = issue(7, { status: done, resolutiondate: ago(1) });
  const third = await h.run(NOW + 120000);
  expect(h.store.appendSnapshot).toHaveBeenCalledTimes(3);
  expect(third.ideas[1].blockers[0]).toMatchObject({ thenProvenance: "observed", nowState: "resolved" });
  const fourth = await h.run(NOW + 180000);
  expect(fourth.ideas[1].blockers[0].thenProvenance).toBe("observed");
  expect(h.store.appendSnapshot).toHaveBeenCalledTimes(3);
});

it("filters by exact Confluence keys and parking date, excludes open blockers and stores no bodies", async () => {
  const h = mockRun({ confluenceSpaceKey: "DOC" });
  const result = await h.run();
  expect(h.confluence.listSpacePages).toHaveBeenCalledWith("10");
  expect(result.integrations.confluence).toBe("ok");
  const [main, control] = result.ideas;
  expect(main.evaluation?.confluence.pages).toMatchObject([{ id: "a", keys: ["DEMO-2"] }]);
  expect(control.evaluation?.confluence.pages).toEqual([]);
  expect(main.evaluation?.score.components.find(c => c.name === "X")?.value).toBe(0.5);
  expect(JSON.stringify([...h.ideas])).not.toMatch(/Confidential source document|"raw"/);
});

it("distinguishes empty Confluence activity from an unavailable configured space", async () => {
  const h = mockRun({ confluenceSpaceId: "10" });
  h.confluence.listSpacePages.mockResolvedValueOnce(denied).mockResolvedValueOnce(ok([]));
  const first = await h.run();
  expect(first.integrations.confluence).toBe("unavailable");
  expect(first.errors).toMatchObject([{ source: "confluence", code: "FORBIDDEN" }]);
  expect(first.ideas[0].evaluation).toMatchObject({
    confluence: { configured: true, available: false }, score: { mode: "jira-only" },
  });
  const second = await h.run(NOW + 60000);
  expect(second.integrations.confluence).toBe("ok");
  expect(second.errors).toEqual([]);
  expect(second.ideas[0].evaluation?.score.mode).toBe("full");
});

it("fails closed without storing a score when a required Jira search fails", async () => {
  const h = mockRun();
  h.jira.searchIssues.mockResolvedValueOnce(ok(h.parked)).mockResolvedValueOnce(denied);
  const result = await h.run();
  expect(result).toMatchObject({ ok: false, integrations: { jira: "unavailable" }, ideas: [],
    errors: [{ source: "jira", code: "FORBIDDEN" }] });
  expect(h.store.saveIdea).not.toHaveBeenCalled();
});

it("forces G2 off and returns the history banner even with a resolution-date fallback", async () => {
  const h = mockRun();
  h.jira.getChangelog.mockResolvedValueOnce(denied);
  const result = await h.run();
  expect(result.historyReadable).toBe(false);
  expect(result.historyBanner).toBe("History could not be read. Original state is unverified.");
  expect(result.errors).toMatchObject([{ key: "DEMO-1", source: "jira", code: "FORBIDDEN" }]);
  expect(result.ideas[0]).toMatchObject({ historyReadable: false, shelvedAtSource: "resolutiondate",
    evaluation: { score: { pass: false, gates: { G2: false } } } });
});

it("rejects unsafe keys and rate-limits per project until the exact 60-second boundary", async () => {
  const h = mockRun();
  expect(await h.run(NOW, "DEMO:other")).toMatchObject({ ok: false, code: "VALIDATION" });
  expect(h.store.getScanLast).not.toHaveBeenCalled();
  await h.run();
  expect(await h.run(NOW + 10100)).toMatchObject({ ok: false, code: "RATE_LIMITED", retryAfterSeconds: 50 });
  expect(await h.run(NOW + 59999)).toMatchObject({ code: "RATE_LIMITED", retryAfterSeconds: 1 });
  expect(h.jira.searchIssues).toHaveBeenCalledTimes(3);
  expect((await h.run(NOW + 60000)).ok).toBe(true);
  expect(h.store.saveScanLast).toHaveBeenCalledTimes(2);
});

it("rejects a simultaneous invocation for the same project", async () => {
  const h = mockRun();
  const results = await Promise.all([h.run(), h.run()]);
  expect(results[0].ok).toBe(true);
  expect(results[1]).toMatchObject({ ok: false, code: "RATE_LIMITED" });
});

it("does not call Jira if another worker wins the scan reservation", async () => {
  const h = mockRun();
  const store = { ...h.store, saveScanLast: async () => new Date(NOW - 3000).toISOString() };
  const result = await runAnalysisCore({ projectKey: "DEMO", nowMs: NOW }, { ...h, store });
  expect(result).toMatchObject({ code: "RATE_LIMITED", retryAfterSeconds: 57 });
  expect(h.jira.searchIssues).not.toHaveBeenCalled();
});

it("keeps natural candidates inactive for 90 days, unscored when blocker-free, and respects marked settings", async () => {
  const h = mockRun({ includeMarkedIdeas: false });
  h.parked.push(issue(10, { updated: ago(89), status: done }),
    issue(11, { updated: ago(90), created: ago(100), status: done }),
    issue(12, { updated: ago(95), created: ago(100), status: open }));
  const result = await h.run();
  expect(result.ideas.map(i => i.jiraKey)).toEqual(["DEMO-11"]);
  expect(result.ideas[0].evaluation).toBeUndefined();
  expect(h.store.appendSnapshot).not.toHaveBeenCalled();
});

it("applies a stored dismissal only to its idea and leaves the decision untouched", async () => {
  const h = mockRun();
  const decision: IdeaDecision = { schemaVersion: 1, ideaId: "idea-1", updatedAt: ago(1),
    visibility: "dismissed", reason: "duplicate", history: [] };
  h.decisions.set(decision.ideaId, structuredClone(decision));
  const result = await h.run();
  expect(result.ideas[0].evaluation?.score).toMatchObject({ gates: { G4: false }, pass: false });
  expect(result.ideas[1].evaluation?.score.gates.G4).toBe(true);
  expect(h.decisions.get(decision.ideaId)).toEqual(decision);
  expect(h.ideas.get(decision.ideaId)?.evaluation?.score.gates.G4).toBe(true);
});

it("caps 25 ideas, 20 blocker histories, three simultaneous reads, and ten suggestions per idea", async () => {
  const h = mockRun();
  h.parked.length = h.blockers.length = h.current.length = 0;
  for (let n = 1; n <= 30; n++) {
    h.parked.push(dormant(n, n + 100));
    h.blockers.push(issue(n + 100, { status: done, resolutiondate: ago(3) }));
    h.current.push(issue(n + 200, { summary: "Offline field diagnostics" }));
  }
  let active = 0, peak = 0;
  h.jira.getChangelog.mockImplementation(async () => {
    peak = Math.max(peak, ++active);
    await Promise.resolve();
    active--;
    return ok([]);
  });
  const result = await h.run();
  expect(result.ideas).toHaveLength(25);
  expect(h.jira.getChangelog).toHaveBeenCalledTimes(45);
  expect(peak).toBe(3);
  expect(result.errors.map(e => e.code)).toEqual(["IDEA_LIMIT", "HISTORY_LIMIT"]);
  expect(result.candidates.filter(c => c.ideaId === "idea-1")).toHaveLength(10);
  // 13 full groups of 30 comparisons and 10 more exhaust the 400-pair budget.
  expect(new Set(result.candidates.map(c => c.ideaId)).size).toBe(14);
});

it("reports missing blockers and snapshot failures without inventing a resolution", async () => {
  const h = mockRun();
  h.blockers.shift();
  h.store.appendSnapshot.mockRejectedValueOnce(new Error("failed"));
  const result = await h.run();
  expect(result.ideas[0].blockers[0].nowState).toBe("unknown");
  expect(result.ideas[0].evaluation?.score.gates.G2).toBe(false);
  expect(result.errors.map(e => e.code)).toEqual(["UNAVAILABLE", "STORAGE_FAILED"]);
});

it("uses history when snapshot reads fail and never appends over an unknown baseline", async () => {
  const h = mockRun();
  h.store.latestSnapshot.mockRejectedValueOnce(new Error("unreadable"));
  const result = await h.run();
  expect(result.errors).toMatchObject([{ source: "storage", key: "idea-1" }]);
  expect(result.ideas[0].blockers[0].thenProvenance).toBe("reconstructed");
  expect(h.snapshots.has("idea-1")).toBe(false);
});

it("prioritizes a high-promise late idea and batches unique keys in groups of at most 50", async () => {
  const h = mockRun();
  h.parked.length = h.blockers.length = 0;
  for (let n = 1; n <= 10; n++) {
    const row = dormant(n, 100 + n);
    const keys = Array.from({ length: 6 }, (_, i) => 100 + n * 6 + i);
    row.fields!.description = "Blocked by: " + keys.map(k => "DEMO-" + k).join(" ");
    h.parked.push(row);
    keys.forEach((k, index) => h.blockers.push(issue(k, {
      status: n === 10 || index < 5 ? done : open, resolutiondate: ago(3),
    })));
  }
  await h.run();
  const sizes = h.jira.searchIssues.mock.calls.flatMap(([p]) => p.kind === "blockers" ? [p.keys.length] : []);
  expect(sizes).toEqual([50, 10]);
  const calls = h.jira.getChangelog.mock.calls.map(([key]) => key).slice(10);
  expect(calls).toHaveLength(20);
  expect(calls.slice(0, 6)).toEqual(["DEMO-160", "DEMO-161", "DEMO-162", "DEMO-163", "DEMO-164", "DEMO-165"]);
});

it("registers runAnalysis, stores a validated evaluation and does not retry failed search POSTs", async () => {
  const invoke = () => handler({ call: { functionKey: "runAnalysis", payload: { projectKey: "DEMO" } },
    context: {} }, { installContext: "installation-A", principal: { accountId: "user" } });
  const reply = (data: unknown) => ({ ok: true, status: 200, json: async () => data });
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(NOW);
    sdk.request.mockResolvedValueOnce({ ok: false, status: 503 });
    expect(await invoke()).toMatchObject({ ok: false, ideas: [], code: "UPSTREAM" });
    expect(sdk.request).toHaveBeenCalledTimes(1);
    vi.setSystemTime(NOW + 60000);
    sdk.request.mockImplementation(async (path: string, init: { body?: string }) => {
      if (path.includes("/changelog")) return reply({ values: [] });
      const { jql } = JSON.parse(init.body!);
      if (jql.startsWith("key in")) return reply({ issues: [issue(2, { status: done, resolutiondate: ago(1) })] });
      return reply({ issues: jql.includes("second-spark-dormant") ? [dormant(1, 2)] : [] });
    });
    expect(await invoke()).toMatchObject({ ok: true, errors: [], ideas: [{ jiraKey: "DEMO-1" }] });
    expect(sdk.transaction).toHaveBeenCalledOnce();
    expect(sdk.write).toHaveBeenCalledWith("idea-1", expect.objectContaining({ projectKey: "DEMO",
      payload: expect.objectContaining({ payload: expect.objectContaining({ evaluation: expect.any(Object) }) }),
    }), { keyPolicy: "OVERRIDE" });
    expect(sdk.records.get("ss:v1:scan:last:DEMO")).toMatchObject({ payload: new Date(NOW + 60000).toISOString() });
    expect(await invoke()).toMatchObject({ code: "RATE_LIMITED", retryAfterSeconds: 60 });
  } finally {
    vi.useRealTimers();
  }
});

it("keeps unscored related ideas eligible for human review", async () => {
  const h = mockRun();
  h.parked[0].fields!.description = "Problem: No local storage";
  const item = (await h.run()).ideas[0];
  expect(item.evaluation).toBeUndefined();
  expect(buildIdeaListItem(item, undefined, undefined, NOW)).toMatchObject({ stamp: "NEEDS A HUMAN REVIEW" });
  expect(buildIdeaListItem({ ...item, relatedCandidates: [] }, undefined, undefined, NOW).stamp).toBeUndefined();
});

it("queries 180 days by default when neither settings record exists", async () => {
  const h = mockRun();
  await runAnalysisCore({ projectKey: "DEMO", nowMs: NOW }, {
    jira: h.jira, confluence: h.confluence, store: { ...h.store, getProjectSettings: async () => undefined },
  });
  expect(h.jira.searchIssues).toHaveBeenCalledWith(expect.objectContaining({ kind: "dormant", dormantDays: 180 }));
});

