import { expect, it } from "vitest";
import { buildBreakdown } from "../src/engine/breakdown";
import { sparkScore } from "../src/engine/spark-score";
import { cases, NOW } from "./fixtures/demo-field-diagnostics";

for (const [name, input] of Object.entries(cases)) {
  it(name + " reconciles all displayed points with the frozen score", () => {
    const score = sparkScore(input);
    const view = buildBreakdown(score, input.idea, input.signals, NOW);
    expect(view.rows.map(row => row.label)).toEqual([
      "Blocker resolution", "Structured overlap", "Recency & momentum", "Cross-product evidence", "Readiness",
    ]);
    expect(view.rows.reduce((sum, row) => sum + row.points, 0)).toBe(view.totalUnrounded);
    expect(Math.round(view.totalUnrounded)).toBe(score.value);
    for (const row of view.rows) {
      expect(row.points + row.headroom).toBeCloseTo(row.weight * 100, 8);
      expect(row.explanation.length).toBeGreaterThan(0);
    }
    expect(view.gates).toEqual(score.gates);
    if (name === "A") expect(view.rows.map(r => r.points)).toEqual([40, 13, 14.25, 7.5, 15]);
    if (name === "B") expect(view.rows[3].explanation)
      .toBe("Not available: no Confluence space configured. Maximum reachable score is 85.");
  });
}
