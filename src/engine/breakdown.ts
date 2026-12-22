import type { Idea, ScoreBreakdown, ScoreComponent, Signal, SparkScore } from "../types/domain";
import { explainComponent, explainGates } from "./explanations";

const labels = {
  B: "Blocker resolution", O: "Structured overlap", M: "Recency & momentum",
  X: "Cross-product evidence", R: "Readiness",
};

// A sum of independently rounded rows can cross the half-point boundary.
// Move a cent on the row with the largest rounding loss only when necessary.
function displayedPoints(components: ScoreComponent[], value: number) {
  const points = components.map(c => Math.round(c.contribution * 100) / 100);
  const total = () => points.reduce((sum, p) => sum + p, 0);
  const direction = Math.sign(value - Math.round(total()));
  if (direction) {
    const indices = components.map((_, i) => i).sort((i, j) =>
      direction * ((components[j].contribution - points[j]) - (components[i].contribution - points[i])));
    for (const i of indices) {
      if (Math.round(total()) === value) break;
      const adjusted = (Math.round(points[i] * 100) + direction) / 100;
      if (adjusted >= 0 && adjusted <= components[i].weight * 100) points[i] = adjusted;
    }
  }
  return points;
}

export function buildBreakdown(
  score: SparkScore, idea: Idea, signals: readonly Signal[], nowMs: number,
): ScoreBreakdown {
  const order = Object.keys(labels);
  const components = [...score.components].sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
  const points = displayedPoints(components, score.value);
  const rows = components.map((c, index) => ({
    ...c, label: labels[c.name], points: points[index],
    headroom: Math.round((c.weight * 100 - points[index]) * 100) / 100,
    explanation: explainComponent(c, score, idea, signals, nowMs),
  }));
  return {
    rows, gates: score.gates, gateSentences: explainGates(score.gates),
    totalUnrounded: rows.reduce((sum, row) => sum + row.points, 0),
    pass: score.pass, value: score.value,
  };
}
