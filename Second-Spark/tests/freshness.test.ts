import { expect, it } from "vitest";
import { freshness } from "../src/engine/freshness";
import { cases, evaluated, NOW } from "./fixtures/demo-field-diagnostics";

const ago = (days: number) => new Date(NOW - days * 86_400_000).toISOString();

it("uses DEMO-3 as the latest resolution and ignores still-open blockers", () => {
  expect(freshness(evaluated(), NOW)).toMatchObject({
    unblocked: "Unblocked 1 day ago", checked: "Checked today", status: "fresh",
  });
  expect(freshness(evaluated(cases.C), NOW).unblocked).toBe("Unblocked 2 days ago");
  expect(freshness(evaluated(cases.D), NOW).unblocked).toBe("Unblocked: date unknown");
});

it.each([
  [0, "Unblocked today", "Checked today", "fresh"],
  [1.99, "Unblocked 1 day ago", "Checked 1 day ago", "fresh"],
  [2, "Unblocked 2 days ago", "Checked 2 days ago", "aging"],
  [7.99, "Unblocked 7 days ago", "Checked 7 days ago", "aging"],
  [8, "Unblocked 8 days ago", "Checked 8 days ago. Run analysis", "stale"],
  [59, "Unblocked 59 days ago", "Checked 59 days ago. Run analysis", "stale"],
  [60, "Unblocked Oct 21", "Checked 60 days ago. Run analysis", "stale"],
] as const)("uses whole-day boundaries for %s days", (days, unblocked, checked, status) => {
  const record = evaluated();
  const result = freshness({
    ...record, blockers: [{ ...record.blockers[0], resolvedAt: ago(days) }],
    evaluation: { ...record.evaluation, evaluatedAt: ago(days) },
  }, NOW);
  expect(result).toMatchObject({ unblocked, checked, status, stale: status === "stale" });
});
