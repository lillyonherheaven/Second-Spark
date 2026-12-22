import { beforeEach, expect, it, vi } from "vitest";
import { handler } from "../src/index";
import { destination, issueSummary, settingsErrors } from "../src/engine/settings";
import type { ProjectSettings } from "../src/types/domain";

const mocks = vi.hoisted(() => ({
  save: vi.fn(), access: vi.fn(), types: vi.fn(), links: vi.fn(), spaces: vi.fn(), progress: vi.fn(),
}));
vi.mock("../src/integrations/jira.client", () => ({
  createClients: () => ({
    jira: { getMyPermissions: mocks.access, listIssueTypes: mocks.types, listLinkTypes: mocks.links,
      listProjects: async () => ({ ok: true, data: [{ key: "PLAN" }] }) },
    confluence: { listSpaces: mocks.spaces },
  }),
}));
vi.mock("../src/storage/repository", () => ({
  saveProjectSettings: mocks.save, getSeedProgress: mocks.progress, getProjectSettings: async () => settings,
}));
const settings: ProjectSettings = { projectKey: "DEMO", dormantDays: 30,
  followUp: { issueTypeId: "12", targetProjectKey: "PLAN", linkTypeName: "Relates", assignToOwner: true } };
function invoke(functionKey: string, payload = {}) {
  return handler({ call: { functionKey, payload }, context: {} });
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.access.mockResolvedValue({ ok: true, data: { permissions: { ADMINISTER_PROJECTS: { havePermission: true } } } });
  mocks.types.mockResolvedValue({ ok: true, data: [{ id: "12" }] });
  mocks.links.mockResolvedValue({ ok: true, data: [{ name: "Relates", inward: "relates to", outward: "relates to" }] });
});
it("shares the exact Jira preview and destination with the write handler", () => {
  expect(issueSummary("x".repeat(300))).toEqual("Revisit: " + "x".repeat(231));
  expect(destination("DEMO", settings)).toEqual({ issueTypeId: "12", projectKey: "PLAN", linkTypeName: "Relates" });
});
it.each([29, 720.5, 721])("rejects invalid dormancy %s with the same field error as the form", async dormantDays => {
  const invalid = { ...settings, dormantDays };
  expect(await invoke("saveSettings", { settings: invalid })).toMatchObject({
    ok: false, code: "VALIDATION", fieldErrors: settingsErrors(invalid),
  });
  expect(mocks.save).not.toHaveBeenCalled();
});
it.each([30, 720])("accepts %s days and validates the target project's issue type", async dormantDays => {
  const input = { ...settings, dormantDays };
  await invoke("saveSettings", { settings: input });
  expect(mocks.types).toHaveBeenCalledWith("PLAN");
  expect(mocks.save).toHaveBeenCalledWith(input);
});
it("refuses subtasks and asymmetric link types", async () => {
  mocks.types.mockResolvedValue({ ok: true, data: [{ id: "12", subtask: true }] });
  mocks.links.mockResolvedValue({ ok: true, data: [{ name: "Relates", inward: "blocks", outward: "blocked by" }] });
  expect(await invoke("saveSettings", { settings })).toMatchObject({
    code: "VALIDATION", fieldErrors: { issueTypeId: expect.any(String), linkTypeName: expect.any(String) },
  });
  expect(mocks.save).not.toHaveBeenCalled();
});
it("keeps saved demo progress admin-only", async () => {
  mocks.progress.mockResolvedValue({ next: "unblock" });
  expect(await invoke("getSettings", { projectKey: "DEMO" })).toMatchObject({ seedNext: "unblock" });
  mocks.access.mockResolvedValue({ ok: true, data: { permissions: {} } });
  expect(await invoke("getSettings", { projectKey: "DEMO" })).toMatchObject({ canEdit: false });
  expect(mocks.progress).toHaveBeenCalledTimes(1);
  expect(await invoke("saveSettings", { settings })).toMatchObject({ code: "FORBIDDEN" });
  expect(mocks.save).not.toHaveBeenCalled();
});
it.each([["INSTALL_REQUIRED", "not_installed"], ["FORBIDDEN", "no_scope"], ["NETWORK", "unavailable"]])(
  "keeps Jira status when Confluence returns %s", async (code, confluence) => {
    mocks.spaces.mockResolvedValue({ ok: false, code });
    expect(await invoke("healthCheck")).toMatchObject({ jira: "ok", confluence });
  });

it.each(["", "12345678901", "-1", "Task"])("rejects invalid issue type %s", async issueTypeId => {
  const input = { ...settings, followUp: { ...settings.followUp, issueTypeId } };
  expect(await invoke("saveSettings", { settings: input })).toMatchObject({
    code: "VALIDATION", fieldErrors: { issueTypeId: expect.any(String) },
  });
  expect(mocks.save).not.toHaveBeenCalled();
});

it("validates the source before permissions and checks target membership before type lookup", async () => {
  expect(await invoke("saveSettings", { settings: { ...settings, projectKey: "DEMO-1" } }))
    .toMatchObject({ code: "VALIDATION", fieldErrors: { projectKey: expect.any(String) } });
  expect(mocks.access).not.toHaveBeenCalled();
  const followUp = { ...settings.followUp!, targetProjectKey: "OTHER" };
  expect(await invoke("saveSettings", { settings: { ...settings, followUp } }))
    .toMatchObject({ code: "VALIDATION", fieldErrors: { targetProjectKey: expect.any(String) } });
  expect(mocks.types).not.toHaveBeenCalled();
  expect(mocks.save).not.toHaveBeenCalled();
});
