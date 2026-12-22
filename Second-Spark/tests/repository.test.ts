import { memory } from "./fixtures/memory-kvs";
import { beforeEach, expect, it, vi } from "vitest";
import { ENTITIES, type IdeaDecision } from "../src/types/domain";
import * as keys from "../src/storage/keys";
import * as repo from "../src/storage/repository";
import { at, idea, proposal } from "./fixtures/records";


beforeEach(() => {
  memory.records.clear();
  memory.entities.clear();
  vi.clearAllMocks();
});

it("validates every scoped key before using it", async () => {
  expect(Object.keys(keys).filter(name => name.endsWith("Key"))).toHaveLength(5);
  expect(keys.projectSettingsKey("SP")).toBe("ss:v1:settings:project:SP");
  expect(keys.globalSettingsKey()).toBe("ss:v1:settings:global");
  expect(keys.scanLastKey("SP")).toBe("ss:v1:scan:last:SP");
  expect(keys.decisionKey(idea.id)).toBe("ss:v1:decision:idea-1");
  expect(keys.seedKey("SP")).toBe("ss:v1:seed:SP");
  for (const bad of ["", "sp", "SP:global", "1AA", "SP ", "SP/other"]) {
    expect(() => keys.projectSettingsKey(bad)).toThrow();
  }
  expect(() => keys.decisionKey("idea-1:extra")).toThrow();
  await expect(repo.getProposal("bad/path")).rejects.toMatchObject({ code: "VALIDATION" });
});

it("stores the index attributes and an independently validated envelope", async () => {
  await expect(repo.getIdea(idea.id)).resolves.toBeUndefined();
  await repo.saveIdea(idea);
  expect(memory.set).toHaveBeenCalledWith(ENTITIES.idea, idea.id, {
    status: "dormant", projectKey: "SP", updatedAt: at,
    payload: { schemaVersion: 1, recordId: idea.id, createdAt: at, updatedAt: at, payload: idea },
  }, { keyPolicy: "OVERRIDE" });
  expect(await repo.getIdea(idea.id)).toEqual(idea);
  await repo.saveIdea({ ...idea, status: "revived" });
  expect((await repo.listIdeasByStatus("dormant")).items).toHaveLength(0);
  expect((await repo.listIdeasByStatus("revived")).items[0].status).toBe("revived");
});

it("migrates v2 records without mutating storage or silently writing a missing brief", async () => {
  const legacy = { ...idea, schemaVersion: 2 };
  memory.table(ENTITIES.idea).set(idea.id, {
    status: idea.status, projectKey: idea.projectKey, updatedAt: at,
    payload: { recordId: idea.id, schemaVersion: 1, createdAt: at, updatedAt: at, payload: legacy },
  });
  expect(await repo.getIdea(idea.id)).toEqual(idea);
  expect((await repo.listIdeasByProject("SP")).items).toEqual([idea]);
  const { brief, briefHash, ...rest } = proposal;
  memory.table(ENTITIES.proposal).set(proposal.id, {
    ideaId: idea.id, state: "draft", createdAt: at,
    payload: { recordId: proposal.id, schemaVersion: 1, createdAt: at, updatedAt: at,
      payload: { ...rest, schemaVersion: 2 } },
  });
  expect(await repo.getProposal(proposal.id)).toEqual({ ...rest, needsBriefRebuild: true });
  await expect(repo.setProposalState(proposal.id, "accepted")).rejects.toMatchObject({ code: "VALIDATION" });
  expect(memory.set).not.toHaveBeenCalled();
});

it("rejects oversized UTF-8 records, tokens and full documents before persistence", async () => {
  const ref = { ...idea.sourceRefs[0], title: "界".repeat(1024) };
  const oversized = { ...idea, sourceRefs: Array(90).fill(ref) };
  await expect(repo.saveIdea(oversized)).rejects.toMatchObject({ code: "SCHEMA_INVALID", recordId: idea.id,
    message: expect.stringContaining("240 KiB") });
  const unsafe = { ...idea, token: "test-only", raw: "<p>Document</p>" };
  await expect(repo.saveIdea(unsafe)).rejects.toMatchObject({ code: "SCHEMA_INVALID" });
  expect(memory.set).not.toHaveBeenCalled();
  memory.table(ENTITIES.idea).set(idea.id, { payload: oversized });
  await expect(repo.getIdea(idea.id)).rejects.toThrow("240 KiB");
});

it("reports every corrupt ID across pages and continues with the valid records", async () => {
  const table = memory.table(ENTITIES.idea);
  for (const id of ["idea-1", "idea-2", "idea-3", "idea-4"] as const) await repo.saveIdea({ ...idea, id });
  table.get("idea-1")!.payload = null;
  table.get("idea-2")!.payload = table.get("idea-3")!.payload;
  table.get("idea-3")!.status = "revived";
  await expect(repo.getIdea("idea-1")).rejects.toMatchObject({ code: "SCHEMA_INVALID", recordId: "idea-1" });
  const result = await repo.listIdeasByProject("SP");
  expect(result.items.map(i => i.id)).toEqual(["idea-4"]);
  expect(result.errors.map(e => e.recordId)).toEqual(["idea-1", "idea-2", "idea-3"]);
  expect(result.errors.every(e => e.code === "SCHEMA_INVALID")).toBe(true);
});

function snapshot(number: number): repo.StoredSnapshot {
  return { ideaId: idea.id, capturedAt: new Date(Date.parse(at) + number * 1000).toISOString(),
    blockers: [{ key: "SP-2", statusCategory: "done" }] };
}

it("appends 50 immutable snapshots and refuses the 51st even if an older record is corrupt", async () => {
  expect(await repo.latestSnapshot(idea.id)).toBeUndefined();
  for (let i = 0; i < 50; i++) await repo.appendSnapshot(snapshot(i));
  expect(await repo.latestSnapshot(idea.id)).toEqual(snapshot(49));
  const first = await repo.listSnapshots(idea.id);
  expect(first.items).toHaveLength(50);
  expect(first.items[49]).toEqual(snapshot(0));
  const table = memory.table(ENTITIES.snapshot);
  table.values().next().value!.payload = {};
  await expect(repo.appendSnapshot(snapshot(50))).rejects.toMatchObject({ code: "SNAPSHOT_LIMIT" });
  const { items, errors } = await repo.listSnapshots(idea.id);
  expect(items).toHaveLength(49);
  expect(errors).toHaveLength(1);
  expect(table.size).toBe(50);
  await repo.appendSnapshot({ ...snapshot(0), ideaId: "idea-2" });
  expect(table.size).toBe(51);
});

it("does not overwrite a slot on simultaneous appends", async () => {
  const result = await Promise.allSettled([repo.appendSnapshot(snapshot(1)), repo.appendSnapshot(snapshot(2))]);
  expect(result.map(r => r.status).sort()).toEqual(["fulfilled", "rejected"]);
  expect((await repo.listSnapshots(idea.id)).items).toEqual([snapshot(1)]);
});

it("loads the newest proposal by idea and conditionally changes only its state", async () => {
  const older = { ...proposal, id: "proposal-2", createdAt: "2026-01-01T00:00:00Z" };
  await repo.saveProposal(older);
  await repo.saveProposal(proposal);
  expect(await repo.getProposalByIdea(idea.id)).toEqual(proposal);
  await expect(repo.setProposalState(proposal.id, "created", "accepted")).rejects.toMatchObject({
    code: "STATE_CONFLICT",
  });
  const results = await Promise.allSettled([
    repo.setProposalState(proposal.id, "accepted", "draft"),
    repo.setProposalState(proposal.id, "dismissed", "draft"),
  ]);
  expect(results.map(r => r.status).sort()).toEqual(["fulfilled", "rejected"]);
  expect(await repo.getProposal(proposal.id)).toMatchObject({ state: "accepted", brief: proposal.brief });
  expect(await repo.getProposal(older.id)).toEqual(older);
});

it("conditionally inserts a draft and grants exactly one create claim", async () => {
  await repo.saveProposal(proposal, null);
  const claim = { ...proposal, state: "creating" as const, creatingAt: at, creationProjectKey: "SP" };
  const results = await Promise.allSettled([repo.saveProposal(claim, "draft"), repo.saveProposal(claim, "draft")]);
  expect(results.map(result => result.status).sort()).toEqual(["fulfilled", "rejected"]);
  await expect(repo.saveProposal(proposal, null)).rejects.toThrow("Conflict");
  expect(await repo.getProposal(proposal.id)).toEqual(claim);
});

it("delegates to Jira label search without writing an unverified lock", async () => {
  const find = vi.fn(async () => true);
  expect(repo.LOCK_SUPPORTED).toBe(false);
  expect(await repo.lockProposal(proposal.id, find)).toBe("existing");
  expect(find).toHaveBeenCalledWith(proposal.id);
  expect(await repo.lockProposal(proposal.id, async () => false)).toBe("clear");
  expect(memory.kvs.set).not.toHaveBeenCalled();
});

it("keeps decisions independent of repeated analysis writes and supports restore", async () => {
  const decision: IdeaDecision = { ideaId: idea.id, schemaVersion: 1, visibility: "dismissed",
    reason: "duplicate", updatedAt: at, history: [] };
  await repo.saveDecision(decision);
  await repo.saveIdea(idea);
  await repo.saveIdea({ ...idea, title: "Revised" });
  expect(await repo.getDecision(idea.id)).toEqual(decision);
  await repo.deleteDecision(idea.id);
  expect(await repo.getDecision(idea.id)).toBeUndefined();
  expect((await repo.getIdea(idea.id))?.title).toBe("Revised");
});

it("round-trips settings, scan timestamp and seed progress with bounded schemas", async () => {
  const settings = { projectKey: "SP", dormantDays: 7, confluenceSpaceKey: "DOC" };
  const seed = { projectKey: "SP", updatedAt: at, completed: true, createdIssueKeys: ["SP-3"] };
  await repo.saveProjectSettings(settings);
  await repo.saveGlobalSettings({ dormantDays: 30 });
  await repo.saveSeedProgress(seed);
  await repo.saveScanLast("SP", at);
  expect(await repo.getProjectSettings("SP")).toEqual(settings);
  expect(await repo.getGlobalSettings()).toEqual({ dormantDays: 30 });
  expect(await repo.getSeedProgress("SP")).toEqual(seed);
  expect(await repo.getScanLast("SP")).toBe(at);
  expect(await repo.getScanLast("XX")).toBeUndefined();
  expect(memory.records.get(keys.scanLastKey("SP"))).toEqual({
    schemaVersion: 1, recordId: keys.scanLastKey("SP"), createdAt: at, updatedAt: at, payload: at,
  });
  await expect(repo.saveScanLast("SP", "bad")).rejects.toMatchObject({ code: "SCHEMA_INVALID" });
  const bad = { ...settings, apiToken: "test-only" };
  await expect(repo.saveProjectSettings(bad)).rejects.toMatchObject({ code: "SCHEMA_INVALID" });
  expect(await repo.getProjectSettings("SP")).toEqual(settings);
  memory.records.set(keys.seedKey("SP"), { schemaVersion: 1, payload: seed });
  await expect(repo.getSeedProgress("SP")).rejects.toMatchObject({
    code: "SCHEMA_INVALID", recordId: keys.seedKey("SP"),
  });
});
