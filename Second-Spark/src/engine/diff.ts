import type { DiffCard, DiffRow, Idea } from "../types/domain";
import { blockerSummary } from "./explanations";
import { isProvable } from "./spark-score";

const state = { resolved: "Done", unresolved: "Open", unknown: "Unknown" };

export function buildDiffCard(idea: Idea, _nowMs: number): DiffCard {
  const rows = idea.blockers.map((b): DiffRow => {
    const unavailable = b.nowState === "unknown" || b.thenState === "unknown";
    const note = unavailable ? "unavailable" : b.thenState === "resolved" ? "resolved-before-parking" : undefined;
    return {
      key: b.key, label: b.ref.title, then: state[b.thenState],
      now: b.nowState === "unknown" ? "Unknown" : b.statusName || state[b.nowState],
      provenance: b.thenProvenance, countsTowardScore: isProvable(b),
      ...(note && { note }), ...(b.thenAt && { thenAt: b.thenAt }),
      ...(b.resolvedAt && { resolvedAt: b.resolvedAt }),
      ...(b.resolvedBy && { resolvedBy: b.resolvedBy }),
      sources: [{ product: b.ref.product, label: b.key, url: b.ref.url }],
    };
  });
  return { title: idea.title, rows, summary: blockerSummary(idea), historyReadable: idea.historyReadable };
}
