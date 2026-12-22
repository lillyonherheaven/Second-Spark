import { LIMITS, type Idea, type RelatedWork, type Signal, type SignalKind, type SourceRef } from "../types/domain";
import { decayedWeight } from "./momentum";

const weights: Record<SignalKind, number> = {
  blocker_resolved: 0.85,
  related_work_created: 0.80,
  related_work_updated: 0.55,
  related_page_updated: 0.70,
};
const recentWindow = 30 * 86_400_000;

export interface PageEvidence {
  ref: SourceRef;
  // Use the original storage string so Jira macro parameters retain exact case.
  raw: string;
}

type SignalIdea = Pick<Idea, "id" | "jiraKey" | "blockers" | "shelvedAt">;

// Supply independently related Jira work here. Lexical candidates alone are not evidence.
export function buildSignals(
  idea: SignalIdea, related: readonly RelatedWork[], pages: readonly PageEvidence[], nowMs: number,
): Signal[] {
  const shelf = Date.parse(idea.shelvedAt ?? "");
  const dated = Number.isFinite(shelf);
  const keys = new Set([idea.jiraKey, ...idea.blockers.map(b => b.key)]);
  const signals = new Map<string, Signal>();

  function emit(kind: SignalKind, ref: SourceRef, observedAt: string | undefined, fact: string) {
    if (!observedAt || !ref.url.trim()) return;
    const time = Date.parse(observedAt);
    if (!Number.isFinite(time) || time > nowMs) return;
    if (dated && time <= shelf) return;
    if (!dated && kind.startsWith("related_work_") && time < nowMs - recentWindow) return;
    const id = [idea.id, kind, ref.id, observedAt].join(":");
    signals.set(id, {
      schemaVersion: 1, id, ideaId: idea.id, kind, sourceRef: ref,
      observedAt, weight: weights[kind], evidence: fact + " at " + observedAt + ".",
    });
  }

  for (const blocker of idea.blockers) {
    if (blocker.nowState === "resolved" && blocker.thenState !== "resolved") {
      emit("blocker_resolved", blocker.ref, blocker.resolvedAt, blocker.key + " was resolved");
    }
  }
  for (const { ref } of related) {
    if (ref.product !== "jira" || (ref.key && keys.has(ref.key))) continue;
    const name = ref.key ?? ref.title;
    emit("related_work_created", ref, ref.createdAt, name + " was created");
    emit("related_work_updated", ref, ref.updatedAt, name + " was updated");
  }
  if (dated) {
    for (const { ref, raw } of pages) {
      if (ref.product !== "confluence") continue;
      const key = raw.match(/\b[A-Z][A-Z0-9_]{1,9}-\d+\b/g)?.find(value => keys.has(value));
      if (key) emit("related_page_updated", ref, ref.updatedAt,
        "Confluence page " + ref.title + " referencing " + key + " was updated");
    }
  }
  return [...signals.values()]
    .sort((a, b) => decayedWeight(b, nowMs) - decayedWeight(a, nowMs))
    .slice(0, LIMITS.signals);
}
