import { describe, expect, it, vi } from "vitest";
import { handler } from "../src/index";
import { saveProjectSettings, getSeedProgress } from "../src/storage/repository";
import { clearDemo, seedDemo, type DemoDependencies } from "../src/integrations/demo-seed";
import type { DemoRole, SeedProgress, SeedStep } from "../src/types/domain";
import type { JiraIssue, JiraIssueFields, JiraTransition } from "../src/types/jira";
import { buildBlockers } from "../src/engine/blockers";
import { extract } from "../src/engine/extract";
import { buildSignals } from "../src/engine/signals";
import { sparkScore } from "../src/engine/spark-score";

const project = { projectKey: "DEMO", confirmProjectKey: "DEMO" };
type Jira = DemoDependencies["jira"];
const ok = <T>(data: T) => ({ ok: true as const, data });
const frozen = Date.parse("2026-12-20T12:00:00Z");

const sdk = vi.hoisted(() => ({ jira: vi.fn(), kvs: new Map<string, unknown>() }));
vi.mock("@forge/api", () => ({
  default: { asUser: () => ({ requestJira: sdk.jira }) },
  route: (strings: TemplateStringsArray, ...args: unknown[]) =>
    strings.reduce((url, literal, i) => url + (i ? String(args[i - 1]) : "") + literal, ""),
}));
vi.mock("@forge/kvs", () => ({
  kvs: {
    get: async (key: string) => structuredClone(sdk.kvs.get(key)),
    set: async (key: string, value: unknown) => sdk.kvs.set(key, structuredClone(value)),
    delete: async (key: string) => sdk.kvs.delete(key),
  },
  Filter: class {}, FilterConditions: {}, Sort: {},
}));

function harness(component = true) {
  const issues = new Map<string, JiraIssue>();
  const denied = new Set(["ADMINISTER"]);
  let progress: SeedProgress | undefined;
  let time = frozen;
  const events: string[] = [];
  const done: JiraTransition = {
    id: "21", to: { name: "Closed", statusCategory: { key: "done" } }, fields: { resolution: {} },
  };
  const transitions = [
    { id: "11", to: { name: "In Progress", statusCategory: { key: "indeterminate" } } },
    done, { ...done, id: "31" },
  ];
  const jira = {
    getMyPermissions: vi.fn<Jira["getMyPermissions"]>(async (_, requested) => ok({
      permissions: Object.fromEntries(requested.map(p => [p, { havePermission: !denied.has(p) }])),
    })),
    listIssueTypes: vi.fn<Jira["listIssueTypes"]>(async () => ok([{ id: "10001", name: "Task" }])),
    listComponents: vi.fn<Jira["listComponents"]>(async () => ok(component
      ? [{ id: "1", name: "Field-App" }, { id: "2", name: "Web" }] : [])),
    searchIssues: vi.fn<Jira["searchIssues"]>(async parts => {
      if (parts.kind !== "demo") throw new Error("Unexpected query");
      const label = "second-spark-demo" + (parts.role ? "-" + parts.role : "");
      events.push("search " + label);
      return ok([...issues.values()].filter(i => i.fields?.project?.key === parts.projectKey &&
        i.fields.labels?.includes(label)));
    }),
    createIssue: vi.fn<Jira["createIssue"]>(async ({ fields }) => {
      const id = String(issues.size + 1);
      const key = "DEMO-" + id;
      const saved: JiraIssueFields = {
        ...fields, status: { name: "To Do", statusCategory: { key: "new" } }, issuelinks: [],
        components: fields.components ? [{ id: "1", name: "Field-App" }] : [],
        created: new Date(time).toISOString(), updated: new Date(time).toISOString(),
      };
      issues.set(key, { key, id, fields: saved });
      events.push("create " + key);
      return ok({ key, id });
    }),
    getIssue: vi.fn<Jira["getIssue"]>(async key => ok(issues.get(key)!)),
    getIssueLinks: vi.fn<Jira["getIssueLinks"]>(async key => ok(issues.get(key)!.fields!.issuelinks!)),
    createLink: vi.fn<Jira["createLink"]>(async link => {
      const { inwardIssue, outwardIssue } = link;
      issues.get(inwardIssue.key)!.fields!.issuelinks!.push({
        type: { name: "Blocks", inward: "is blocked by", outward: "blocks" }, inwardIssue: outwardIssue,
      });
      return ok(null);
    }),
    getTransitions: vi.fn<Jira["getTransitions"]>(async () => ok(transitions)),
    transitionIssue: vi.fn<Jira["transitionIssue"]>(async (key, id, resolution) => {
      const fields = issues.get(key)!.fields!;
      fields.status = transitions.find(t => t.id === id)!.to;
      if (fields.status?.statusCategory?.key === "done") fields.resolutiondate = new Date(time).toISOString();
      if (resolution && "name" in resolution) fields.resolution = resolution;
      events.push("transition " + key);
      return ok(null);
    }),
    deleteIssue: vi.fn<Jira["deleteIssue"]>(async key => {
      issues.delete(key);
      return ok(null);
    }),
  } satisfies Jira;
  const store = {
    getProjectSettings: vi.fn(async () => ({
      projectKey: "DEMO", dormantDays: 30, followUp: { issueTypeId: "10001" },
    })),
    getGlobalSettings: vi.fn(async () => undefined),
    getSeedProgress: vi.fn(async () => structuredClone(progress)),
    saveSeedProgress: vi.fn(async (record: SeedProgress) => { progress = structuredClone(record); }),
    deleteSeedProgress: vi.fn(async () => { progress = undefined; }),
  };
  const wait = vi.fn(async (ms: number) => { time += ms; events.push("wait " + ms); });
  const deps = { accountId: "acting-user", jira, store, wait } satisfies DemoDependencies;
  const run = (step: SeedStep) => seedDemo({ ...project, step }, deps);
  return { issues, denied, jira, store, wait, deps, run, events, progress: () => progress };
}

it("uses Task for an unconfigured project without saving implicit settings", async () => {
  const h = harness();
  const result = await seedDemo({ ...project, step: "create" }, {
    ...h.deps, store: { ...h.store, getProjectSettings: async () => undefined },
  });
  expect(result.ok).toBe(true);
  expect(h.jira.listIssueTypes).toHaveBeenCalledWith("DEMO");
  expect(h.jira.createIssue.mock.calls[0][0].fields.issuetype.id).toBe("10001");
});

it("searches every role before create, sets real Jira fields and links in the specified direction", async () => {
  const h = harness();
  expect(await h.run("create")).toEqual({ ok: true, step: "create", next: "park", created: {
    idea: "DEMO-1", "blocker-a": "DEMO-2", "blocker-b": "DEMO-3", control: "DEMO-4", "control-blocker": "DEMO-5",
  } });
  const roles: DemoRole[] = ["idea", "blocker-a", "blocker-b", "control", "control-blocker"];
  expect(h.events).toEqual(roles.flatMap((role, i) => ["search second-spark-demo-" + role, "create DEMO-" + (i + 1)]));
  const fields = h.jira.createIssue.mock.calls.map(([body]) => body.fields);
  expect(fields[0]).toMatchObject({
    summary: "Offline diagnostics for field technicians", assignee: { accountId: "acting-user" },
    issuetype: { id: "10001" }, labels: expect.arrayContaining(["offline", "diagnostics", "second-spark-dormant"]),
  });
  expect(fields[3]).toMatchObject({ summary: "Offline mode for admin dashboard",
    labels: expect.arrayContaining(["offline", "second-spark-dormant"]) });
  expect(fields.map(f => f.components)).toEqual([[{ id: "1" }], [{ id: "1" }], [{ id: "1" }], undefined, undefined]);
  const main = extract(h.issues.get("DEMO-1")!);
  expect(main).toMatchObject({ demo: true, extractionMethod: "section", dormancy: "marked" });
  expect(main.blockers.map(b => b.key)).toEqual(["DEMO-2", "DEMO-3"]);
  expect(h.jira.createLink.mock.calls.map(([body]) => body)).toEqual([
    ["DEMO-1", "DEMO-2"], ["DEMO-1", "DEMO-3"], ["DEMO-4", "DEMO-5"],
  ].map(([a, b]) => ({ type: { name: "Blocks" }, inwardIssue: { key: a }, outwardIssue: { key: b } })));
  expect(h.progress()?.next).toBe("park");
});

it("runs park, unblock and current once in order and replays completed steps without writes", async () => {
  const h = harness();
  expect(await h.run("park")).toMatchObject({ code: "VALIDATION" });
  await h.run("create");
  await h.run("create");
  expect(await h.run("park")).toMatchObject({ ok: true, next: "unblock" });
  await h.run("park");
  expect(await h.run("unblock")).toMatchObject({ ok: true, next: "current" });
  await h.run("unblock");
  const result = await h.run("current");
  expect(result).toMatchObject({ ok: true, next: "analyze", created: { related: "DEMO-6", unrelated: "DEMO-7" },
    confluenceSnippet: expect.stringMatching(/DEMO-2.*DEMO-3.*DEMO-6/) });
  expect(await h.run("current")).toEqual(result);
  expect(h.progress()?.completed).toBe(true);
  expect(h.jira.createIssue).toHaveBeenCalledTimes(7);
  expect(h.jira.createLink).toHaveBeenCalledTimes(3);
  expect(h.wait).toHaveBeenCalledExactlyOnceWith(1500);
  expect(h.events.slice(10, 15)).toEqual(["transition DEMO-1", "transition DEMO-4", "wait 1500",
    "transition DEMO-2", "transition DEMO-3"]);
  expect(h.jira.transitionIssue.mock.calls).toEqual([
    ["DEMO-1", "21", { name: "Won't Do" }], ["DEMO-4", "21", { name: "Won't Do" }],
    ["DEMO-2", "21", { name: "Done" }], ["DEMO-3", "21", { name: "Done" }], ["DEMO-6", "11"],
  ]);
  expect(h.issues.get("DEMO-5")?.fields?.status?.statusCategory?.key).toBe("new");
  expect(h.issues.get("DEMO-6")?.fields).toMatchObject({ summary: "Offline diagnostic packet for mobile field teams",
    labels: expect.arrayContaining(["mobile", "offline", "diagnostics"]), components: [{ id: "1", name: "Field-App" }] });
  expect(h.issues.get("DEMO-7")?.fields).toMatchObject({ summary: "Dashboard filter performance", components: [] });
});

it.each([[true, 82, 90], [false, 73, 81]] as const)(
  "derives both scores from seeded Jira responses with component=%s, keeping control out", async (component, jira, full) => {
    const h = harness(component);
    await h.run("create");
    await h.run("park");
    await h.run("unblock");
    const result = await h.run("current");
    if (!result.ok || !result.confluenceSnippet) throw new Error("Missing demo snippet");
    const related = h.issues.get("DEMO-6")!;
    const { tags, components, sourceRefs } = extract(related);
    const currentRelated = [{
      ref: { ...sourceRefs[0], createdAt: related.fields?.created, updatedAt: related.fields?.updated },
      labels: tags, components,
    }];
    const pages = [{ raw: result.confluenceSnippet, ref: {
      product: "confluence" as const, id: "99", title: "Diagnostics", url: "https://example.org/wiki/99",
      updatedAt: new Date(frozen + 2000).toISOString(),
    } }];
    for (const key of ["DEMO-1", "DEMO-4"]) {
      const data = extract(h.issues.get(key)!);
      const idea = { ...data, blockers: buildBlockers(data, h.issues), createdAt: data.createdAt!,
        updatedAt: data.updatedAt!, lastActivityAt: data.lastActivityAt! };
      for (const available of [false, true]) {
        const nowMs = frozen + 3000;
        const confluenceKeyPages = available ? pages : [];
        const signals = buildSignals(idea, currentRelated, confluenceKeyPages, nowMs);
        const score = sparkScore({ idea, signals, currentRelated, confluenceKeyPages,
          confluenceAvailable: available, suppressed: false, nowMs });
        if (key === "DEMO-1") expect(score).toMatchObject({ pass: true, value: available ? full : jira });
        else expect(score).toMatchObject({ pass: false, gates: { G2: false } });
      }
    }
  });

it("recovers an uncertain create by label without a second POST, even during indexing lag", async () => {
  const h = harness();
  const create = h.jira.createIssue.getMockImplementation()!;
  h.jira.createIssue.mockImplementationOnce(async body => {
    await create(body);
    return { ok: false, code: "NETWORK", message: "Response lost" };
  });
  expect(await h.run("create")).toMatchObject({ ok: false, code: "UPSTREAM", step: "create" });
  expect(h.progress()?.pendingRole).toBe("idea");
  h.jira.searchIssues.mockResolvedValueOnce(ok([]));
  expect(await h.run("create")).toMatchObject({ ok: false, code: "UPSTREAM" });
  expect(h.jira.createIssue).toHaveBeenCalledTimes(1);
  expect(await h.run("create")).toMatchObject({ ok: true, next: "park" });
  expect(h.jira.createIssue).toHaveBeenCalledTimes(5);
});

it("does not improvise a Done transition and resumes after the workflow is fixed", async () => {
  const h = harness();
  await h.run("create");
  const normal = h.jira.getTransitions.getMockImplementation()!;
  h.jira.getTransitions.mockImplementationOnce(normal).mockResolvedValueOnce(ok([]));
  expect(await h.run("park")).toMatchObject({ ok: false, step: "park", code: "WORKFLOW_UNSUPPORTED" });
  expect(h.progress()?.next).toBe("park");
  h.jira.getTransitions.mockResolvedValueOnce(ok([{ id: "21", to: { statusCategory: { key: "done" } } }]));
  expect(await h.run("park")).toMatchObject({ ok: true, next: "unblock" });
  expect(h.jira.transitionIssue.mock.calls).toEqual([
    ["DEMO-1", "21", { name: "Won't Do" }], ["DEMO-4", "21"],
  ]);
});

it("preserves rate-limit details and allows retry of a rejected create", async () => {
  const h = harness();
  h.jira.createIssue.mockResolvedValueOnce({
    ok: false, status: 429, code: "RATE_LIMITED", message: "Slow down", retryAfterSeconds: 12,
  });
  expect(await h.run("create")).toMatchObject({ code: "RATE_LIMITED", retryAfterSeconds: 12 });
  expect(await h.run("create")).toMatchObject({ ok: true });
});

it.each(["ADMINISTER_PROJECTS", "CREATE_ISSUES", "TRANSITION_ISSUES", "LINK_ISSUES"])(
  "refuses missing %s without Jira or KVS writes", async permission => {
    const h = harness();
    h.denied.add(permission);
    expect(await h.run("create")).toMatchObject({ ok: false, code: "FORBIDDEN" });
    expect(h.jira.createIssue).not.toHaveBeenCalled();
    expect(h.jira.createLink).not.toHaveBeenCalled();
    expect(h.jira.transitionIssue).not.toHaveBeenCalled();
    expect(h.store.saveSeedProgress).not.toHaveBeenCalled();
  });

it("rejects mismatched typed confirmation before reading or changing data", async () => {
  const h = harness();
  const bad = { ...project, confirmProjectKey: "demo" };
  expect(await seedDemo({ ...bad, step: "create" }, h.deps)).toMatchObject({ code: "VALIDATION" });
  expect(await clearDemo(bad, h.deps)).toMatchObject({ code: "VALIDATION" });
  expect(h.jira.getMyPermissions).not.toHaveBeenCalled();
  expect(h.store.getSeedProgress).not.toHaveBeenCalled();
});

describe("cleanup", () => {
  it("checks delete permission and refuses more than 20 without deleting anything", async () => {
    const h = harness();
    h.denied.add("DELETE_ISSUES");
    expect(await clearDemo(project, h.deps)).toMatchObject({ code: "FORBIDDEN" });
    h.denied.clear();
    h.jira.searchIssues.mockResolvedValueOnce(ok(Array.from({ length: 21 }, (_, i) => ({
      key: "DEMO-" + (i + 1), fields: { project: { key: "DEMO" }, labels: ["second-spark-demo"] },
    }))));
    expect(await clearDemo(project, h.deps)).toMatchObject({ code: "VALIDATION" });
    expect(h.jira.deleteIssue).not.toHaveBeenCalled();
    expect(h.store.deleteSeedProgress).not.toHaveBeenCalled();
  });

  it("only deletes confirmed project demo issues and clears progress", async () => {
    const h = harness();
    await h.run("create");
    h.issues.set("DEMO-99", { key: "DEMO-99", fields: { project: { key: "DEMO" }, labels: [] } });
    h.issues.set("OTHER-1", { key: "OTHER-1", fields: { project: { key: "OTHER" }, labels: ["second-spark-demo"] } });
    expect(await clearDemo(project, h.deps)).toEqual({ ok: true, deleted: 5 });
    expect([...h.issues.keys()]).toEqual(["DEMO-99", "OTHER-1"]);
    expect(h.progress()).toBeUndefined();
  });

  it("refuses a stale search hit when its live issue has lost the demo label", async () => {
    const h = harness();
    await h.run("create");
    h.jira.getIssue.mockResolvedValueOnce(ok({ key: "DEMO-1", fields: { project: { key: "DEMO" }, labels: [] } }));
    expect(await clearDemo(project, h.deps)).toMatchObject({ code: "VALIDATION" });
    expect(h.jira.deleteIssue).not.toHaveBeenCalled();
    expect(h.progress()).toBeDefined();
  });
});

it("uses Forge principal, guarded role searches, KVS checkpoints and transition fields through the handler", async () => {
  const call = (step: SeedStep) => ({
    call: { functionKey: "seedDemo", payload: { ...project, step, accountId: "spoofed", canEdit: true } },
    context: {},
  });
  const principal = { principal: { accountId: "admin" } };
  expect(await handler(call("create"))).toMatchObject({ code: "FORBIDDEN" });
  expect(sdk.jira).not.toHaveBeenCalled();
  await saveProjectSettings({ projectKey: "DEMO", dormantDays: 30, followUp: { issueTypeId: "10001" } });
  const created: JiraIssue[] = [];
  const searches: string[] = [];
  const transitions: unknown[] = [];
  const reply = (data: unknown) => ({ ok: true, status: 200, json: async () => data });
  sdk.jira.mockImplementation(async (url: string, init: { method: string; body?: string }) => {
    const body = init.body ? JSON.parse(init.body) : undefined;
    if (url.includes("/mypermissions?")) return reply({ permissions: Object.fromEntries(
      ["ADMINISTER_PROJECTS", "CREATE_ISSUES", "TRANSITION_ISSUES", "LINK_ISSUES"]
        .map(key => [key, { havePermission: true }])) });
    if (url.includes("/component?")) return reply({ values: [{ id: "1", name: "Field-App" }] });
    if (url.endsWith("/search/jql")) {
      searches.push(body.jql);
      return reply({ issues: [] });
    }
    if (url.endsWith("/issue")) {
      const id = String(created.length + 1);
      const issue = { id, key: "DEMO-" + id, fields: {
        ...body.fields, issuetype: { ...body.fields.issuetype, name: "Task" },
        components: body.fields.components?.map(() => ({ id: "1", name: "Field-App" })) ?? [],
        status: { name: "To Do", statusCategory: { key: "new" } },
      } };
      created.push(issue);
      return reply({ id, key: issue.key });
    }
    if (url.endsWith("?fields=issuelinks")) return reply({ fields: { issuelinks: [] } });
    if (url.endsWith("/issueLink")) return reply(null);
    if (url.includes("/transitions?")) return reply({ transitions: [{
      id: "9", to: { statusCategory: { key: "done" } },
      fields: { resolution: { allowedValues: [{ id: "81", name: "Won't Do" }] } },
    }] });
    if (url.endsWith("/transitions")) {
      transitions.push(body);
      return reply(null);
    }
    return reply(created.find(issue => url.includes("/" + issue.key + "?")));
  });
  expect(await handler(call("create"), principal)).toMatchObject({ ok: true, next: "park" });
  expect(searches[0]).toBe('project = "DEMO" AND labels = "second-spark-demo-idea"');
  expect(created[0].fields?.assignee?.accountId).toBe("admin");
  expect(await getSeedProgress("DEMO")).toMatchObject({ next: "park", created: { idea: "DEMO-1" } });
  expect(await handler(call("park"), principal)).toMatchObject({ ok: true, next: "unblock" });
  expect(transitions).toEqual(Array(2).fill({ transition: { id: "9" }, fields: { resolution: { id: "81" } } }));
  expect([...sdk.kvs.keys()]).toEqual(["ss:v1:settings:project:DEMO", "ss:v1:seed:DEMO"]);
});
