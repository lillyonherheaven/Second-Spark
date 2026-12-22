import { memory } from "../fixtures/memory-kvs";
import { beforeEach, expect, it, vi } from "vitest";
import { handler } from "../../src/index";
import type { ResolverName } from "../../src/types/resolver-contracts";

const http = vi.hoisted(() => vi.fn());
vi.mock("@forge/api", () => ({
  default: { asUser: () => ({ requestJira: http, requestConfluence: http }) },
  route: (parts: TemplateStringsArray, ...args: unknown[]) => String.raw(parts, ...args),
}));

const project = { projectKey: "DEMO" };
const missing = { ideaId: "idea-42" };
const proposal = { proposalId: "p-idea-42-deadbeef" };
const invoke = (functionKey: ResolverName, payload = {}) => handler({
  call: { functionKey, payload }, context: {},
}, { principal: { accountId: "viewer" } });

beforeEach(() => {
  memory.records.clear();
  memory.entities.clear();
  http.mockReset().mockImplementation(async (path: string) => {
    const reply = (data: unknown) => ({ ok: true, status: 200, json: async () => data });
    if (path.includes("/mypermissions")) return reply({ permissions: {} });
    if (path.includes("/project/search")) return reply({ values: [{ key: "DEMO", name: "Demo" }] });
    if (path.includes("/issuetypes")) return reply({ issueTypes: [{ id: "1", name: "Task" }] });
    if (path.includes("/issueLinkTypes")) return reply({ issueLinkTypes: [
      { name: "Relates", inward: "relates to", outward: "relates to" },
      { name: "Blocks", inward: "blocked by", outward: "blocks" },
    ] });
    if (path.includes("/spaces?")) return reply({ results: [{ id: "7", key: "ENG", name: "Engineering" }] });
    throw new Error("Unexpected request " + path);
  });
});

it("serves a read-only installation and exposes only symmetric link types", async () => {
  expect(await invoke("healthCheck")).toMatchObject({ ok: true, jira: "ok", confluence: "ok" });
  expect(await invoke("getSettings", project)).toMatchObject({ canEdit: false, settings: { ...project, dormantDays: 180, followUp: { issueTypeId: "1" } } });
  expect(await invoke("listProjects")).toMatchObject({ data: [{ key: "DEMO" }] });
  expect(await invoke("listIssueTypes", project)).toMatchObject({ data: [{ name: "Task" }] });
  expect(await invoke("listLinkTypes")).toMatchObject({ data: [{ name: "Relates" }] });
  expect(await invoke("listSpaces")).toMatchObject({ data: [{ id: "7" }] });
  expect(await invoke("getIdeas", { ...project, tab: "all" })).toMatchObject({ ideas: [], errors: [], totalCount: 0 });
});

it("returns typed errors without writes on missing records, bad keys or missing consent", async () => {
  const attempts: [ResolverName, object, string][] = [
    ["runAnalysis", { projectKey: 'DEMO" OR 1=1' }, "VALIDATION"],
    ["saveSettings", { settings: { ...project, dormantDays: 90 } }, "FORBIDDEN"],
    ["getIdeaDetail", missing, "NOT_FOUND"],
    ["createProposal", missing, "NOT_FOUND"],
    ["updateBriefNextStep", { ...proposal, text: "Review the issue" }, "NOT_FOUND"],
    ["snoozeIdea", missing, "NOT_FOUND"],
    ["dismissProposal", missing, "NOT_FOUND"],
    ["dismissIdea", { ...missing, reason: "outdated" }, "NOT_FOUND"],
    ["restoreIdea", missing, "NOT_FOUND"],
    ["createFollowUp", { ...proposal, confirm: false }, "CONFIRMATION_REQUIRED"],
    ["retryFollowUpLink", proposal, "NOT_FOUND"],
    ["seedDemo", { ...project, step: "create", confirmProjectKey: "OTHER" }, "VALIDATION"],
    ["clearDemo", { ...project, confirmProjectKey: "DEMO" }, "FORBIDDEN"],
  ];
  for (const [name, payload, code] of attempts) {
    expect(await invoke(name, payload), name).toMatchObject({ ok: false, code, message: expect.any(String) });
  }
  expect(http.mock.calls.every(([, init]) => init.method === "GET")).toBe(true);
  expect(memory.records.size).toBe(0);
  expect(memory.set).not.toHaveBeenCalled();
});
