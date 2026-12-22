import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { handler } from "../src/index";
import { visibility } from "../src/engine/visibility";
import { assertValid, validateDecision } from "../src/storage/schemas";
import type { IdeaDecision } from "../src/types/domain";
import { evaluated, NOW } from "./fixtures/demo-field-diagnostics";

let idea = evaluated();
let saved: IdeaDecision | undefined;
vi.mock("../src/integrations/jira.client", () => ({
  createClients: () => ({ jira: { getIssue: async () => ({ ok: true, data: {} }) } }),
}));
vi.mock("../src/storage/repository", () => ({
  getIdea: async () => idea, getDecision: async () => saved,
  saveDecision: async (d: IdeaDecision) => {
    assertValid(validateDecision, d);
    saved = d;
  },
}));

function invoke(functionKey: string, values: object = {}, actor = "user-1") {
  const payload = { ideaId: idea.id, accountId: "untrusted", ...values };
  return handler({ call: { functionKey, payload }, context: {} }, { principal: { accountId: actor } });
}
beforeEach(() => {
  vi.useFakeTimers().setSystemTime(NOW);
  idea = structuredClone(evaluated());
  saved = undefined;
});
afterEach(() => { vi.useRealTimers(); });

it.each(["duplicate", "outdated", "not_priority"])("records %s and checks later evidence", async reason => {
  expect(await invoke("dismissIdea", { reason, note: "reviewed" })).toEqual({ ok: true, visibility: "dismissed" });
  expect(visibility(idea, saved, NOW)).toBe("dismissed");
  expect(saved?.history[0]).toMatchObject({ reason, note: "reviewed", byAccountId: "user-1", scoreAtTime: 90 });
  idea.blockers[0].resolvedAt = new Date(NOW + 1).toISOString();
  const revived = reason === "not_priority";
  expect(visibility(idea, saved, NOW + 2)).toBe(revived ? "visible" : "dismissed");
  if (!revived) expect(await invoke("restoreIdea")).toEqual({ ok: true });
  expect(visibility(idea, saved, NOW + 2)).toBe("visible");
  expect(await invoke("restoreIdea")).toMatchObject({ code: "NOTHING_TO_RESTORE" });
});

it("snoozes for exactly 30 days and restores without losing history", async () => {
  const until = NOW + 30 * 86400000;
  expect(await invoke("snoozeIdea")).toEqual({ ok: true, snoozedUntil: new Date(until).toISOString() });
  expect(visibility(idea, saved, until - 1)).toBe("snoozed");
  expect(visibility(idea, saved, until)).toBe("visible");
  expect(await invoke("restoreIdea")).toEqual({ ok: true });
  expect(saved?.history).toHaveLength(2);
  expect(saved?.snoozedUntil).toBeUndefined();
});

it("validates decisions without writing rejected input", async () => {
  expect(await invoke("snoozeIdea", { days: 29 })).toMatchObject({ code: "VALIDATION" });
  expect(await invoke("dismissIdea", { reason: "bad" })).toMatchObject({ code: "VALIDATION" });
  expect(await invoke("dismissIdea", { reason: "outdated", note: "x".repeat(201) })).toMatchObject({ code: "VALIDATION" });
  expect(saved).toBeUndefined();
});

it("keeps the newest 20 events and normalizes the deprecated alias", async () => {
  for (let i = 0; i < 21; i++) await invoke("dismissProposal", { reason: "duplicate" }, "actor-" + i);
  expect(saved?.dismissed?.reason).toBe("not_priority");
  expect(saved?.history).toHaveLength(20);
  expect(saved?.history[0].byAccountId).toBe("actor-1");
  expect(saved?.history.at(-1)?.byAccountId).toBe("actor-20");
});
