import { expect, it } from "vitest";
import { visibility, isSuppressed } from "../src/engine/visibility";
import { sparkScore } from "../src/engine/spark-score";
import type { IdeaDecision } from "../src/types/domain";
import { cases, demo, NOW } from "./fixtures/demo-field-diagnostics";

const baseline = "2026-12-18T10:00:00Z";
const decision: IdeaDecision = {
  schemaVersion: 1, ideaId: demo.idea.id, updatedAt: baseline, history: [], visibility: "visible",
};

it.each(["outdated", "duplicate", "not_priority"] as const)("checks %s before and after DEMO-3 resolves", reason => {
  const dismissed: IdeaDecision = {
    ...decision, visibility: "dismissed", dismissed: { reason, atBlockerResolvedAt: baseline },
  };
  expect(visibility(cases.C.idea, dismissed, NOW)).toBe("dismissed");
  expect(visibility(demo.idea, dismissed, NOW)).toBe(reason === "not_priority" ? "visible" : "dismissed");
  expect(visibility(demo.idea, { ...dismissed, visibility: "visible" }, NOW)).toBe("visible");
  const suppressed = isSuppressed(demo.idea, dismissed, NOW);
  expect(sparkScore({ ...demo, suppressed }).pass).toBe(reason === "not_priority");
});

it("expires a snooze exactly on its boundary and keeps rejected work suppressed", () => {
  const snoozed: IdeaDecision = { ...decision, visibility: "snoozed", snoozedUntil: new Date(NOW).toISOString() };
  expect(visibility(demo.idea, undefined, NOW)).toBe("visible");
  expect(visibility(demo.idea, snoozed, NOW - 1)).toBe("snoozed");
  expect(visibility(demo.idea, snoozed, NOW)).toBe("visible");
  expect(visibility(demo.idea, snoozed, NOW + 1)).toBe("visible");
  expect(isSuppressed({ ...demo.idea, rejected: true }, snoozed, NOW)).toBe(true);
});
