import type { DismissReason, Idea, IdeaDecision, Visibility } from "../types/domain";

export const REVIVE_ON_NEW_EVIDENCE = {
  outdated: false, duplicate: false, not_priority: true,
} as const satisfies Record<DismissReason, boolean>;

export function latestResolutionMs(idea: Idea) {
  let latest = -Infinity;
  for (const blocker of idea.blockers) {
    if (blocker.nowState !== "resolved" || !blocker.resolvedAt) continue;
    const time = Date.parse(blocker.resolvedAt);
    if (time > latest) latest = time;
  }
  return latest;
}

type Decision = IdeaDecision | null | undefined;

export function visibility(idea: Idea, decision: Decision, nowMs: number): Visibility {
  if (!decision) return "visible";
  if (decision.visibility === "dismissed") {
    const reason = decision.dismissed?.reason ?? decision.reason;
    if (!reason || !REVIVE_ON_NEW_EVIDENCE[reason]) return "dismissed";
    const baseline = decision.dismissed?.atBlockerResolvedAt ?? decision.dismissed?.at ?? decision.updatedAt;
    if (!(latestResolutionMs(idea) > Date.parse(baseline))) return "dismissed";
  }
  return Date.parse(decision.snoozedUntil ?? "") > nowMs ? "snoozed" : "visible";
}

export function isSuppressed(idea: Idea, decision: Decision, nowMs: number) {
  return visibility(idea, decision, nowMs) !== "visible" || !!idea.rejected ||
    idea.tags.some(tag => tag.toLowerCase() === "second-spark-rejected");
}

// Refresh decision-dependent gates without modifying the persisted evidence.
// Older evaluations can still contain G4=false from an expired decision.
export function withCurrentDecision(idea: Idea, decision: Decision, nowMs: number): Idea {
  const evaluation = idea.evaluation;
  if (!evaluation) return idea;
  const { score } = evaluation;
  const G4 = !isSuppressed(idea, decision, nowMs);
  const G2 = idea.historyReadable !== false && score.gates.G2;
  if (score.gates.G4 === G4 && score.gates.G2 === G2) return idea;
  const gates = { ...score.gates, G2, G4 };
  return { ...idea, evaluation: { ...evaluation, score: {
    ...score, gates, pass: Object.values(gates).every(Boolean),
  } } };
}
