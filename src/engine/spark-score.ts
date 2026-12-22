import type { Blocker, Idea, RelatedWork, ScoreComponent, Signal, SourceRef, SparkScore } from "../types/domain";
import { publicLabels } from "./blockers";
import { momentum } from "./momentum";
import type { PageEvidence } from "./signals";

export interface Input {
  idea: Idea;
  signals: readonly Signal[];
  currentRelated: readonly RelatedWork[];
  confluenceAvailable: boolean;
  confluenceKeyPages: readonly (PageEvidence | SourceRef)[];
  suppressed: boolean;
  nowMs: number;
}

export const WEIGHTS = { B: 0.40, O: 0.15, M: 0.15, X: 0.15, R: 0.15 } as const;
const quality = { observed: 1, reconstructed: 0.8, inferred: 0.6, unknown: 0 };
const extraction = { section: 1, heuristic: 0.5, "summary-only": 0 };

export function isProvable(blocker: Blocker) {
  return blocker.nowState !== "unknown" && blocker.thenState === "unresolved" && quality[blocker.thenProvenance] > 0;
}

export function resolvedProvable(idea: Idea) {
  return idea.blockers.filter(b => isProvable(b) && b.nowState === "resolved");
}

function jaccard(left: string[], right: string[]) {
  const a = new Set(left.map(s => s.toLowerCase()));
  const b = new Set(right.map(s => s.toLowerCase()));
  const size = new Set([...a, ...b]).size;
  return size ? [...a].filter(s => b.has(s)).length / size : 0;
}

function pageCount({ idea, confluenceKeyPages, nowMs }: Input) {
  const parked = Date.parse(idea.shelvedAt ?? "");
  if (!Number.isFinite(parked)) return 0;
  const keys = new Set([idea.jiraKey, ...idea.blockers.filter(b => b.nowState === "resolved").map(b => b.key)]);
  const ids = new Set<string>();
  for (const page of confluenceKeyPages) {
    const ref = "ref" in page ? page.ref : page;
    const updated = Date.parse(ref.updatedAt ?? "");
    if (ref.product !== "confluence" || !(updated > parked && updated <= nowMs)) continue;
    const text = ref.title + "\n" + ("raw" in page ? page.raw : ref.excerpt ?? "");
    if (!text.match(/\b[A-Z][A-Z0-9_]*-\d+\b/g)?.some(key => keys.has(key))) continue;
    ids.add(ref.id);
  }
  return ids.size;
}

export function sparkScore(input: Input): SparkScore {
  const { idea, currentRelated, signals, nowMs, confluenceAvailable, suppressed } = input;
  const prov = idea.blockers.filter(isProvable);
  const resolved = resolvedProvable(idea);
  const enablers = [...resolved, ...currentRelated];
  const allDone = idea.blockers.length > 0 && idea.blockers.every(b => b.nowState === "resolved");
  const terms = {
    B: prov.length ? resolved.length / prov.length : 0,
    O: 0.6 * jaccard(idea.components, enablers.flatMap(e => e.components)) +
       0.4 * jaccard(publicLabels(idea.tags), publicLabels(enablers.flatMap(e => e.labels))),
    M: momentum(signals, nowMs),
    X: confluenceAvailable ? pageCount(input) / 2 : 0,
    R: 0.5 * Number(allDone) + 0.25 * Number(!!idea.ownerAccountId) + 0.25 * extraction[idea.extractionMethod],
  };
  const components = (Object.keys(WEIGHTS) as ScoreComponent["name"][]).map(name => {
    const value = Math.min(1, Math.max(0, terms[name]));
    const weight = WEIGHTS[name];
    return { name, value, weight, contribution: value * (weight * 100) };
  });
  const value = Math.round(components.reduce((sum, c) => sum + c.contribution, 0));
  const gates = {
    G1: prov.length > 0,
    G2: idea.historyReadable !== false && resolved.length > 0,
    G3: signals.length > 0 && signals.every(s => !!s.sourceRef?.url?.trim()),
    G4: !suppressed,
    G5: value >= 60,
  };
  const coverage = idea.blockers.length ? prov.length / idea.blockers.length : 0;
  const provenanceQuality = prov.length
    ? prov.reduce((sum, b) => sum + quality[b.thenProvenance], 0) / prov.length : 0;
  const breadth = confluenceAvailable ? 1 : 0.5;
  const confidence = Math.round(50 * coverage + 30 * provenanceQuality + 20 * breadth) / 100;
  return {
    ideaId: idea.id, value, band: value < 60 ? "quiet" : value < 75 ? "promising" : "strong",
    mode: confluenceAvailable ? "full" : "jira-only", confidence, components, gates,
    pass: Object.values(gates).every(Boolean), formulaVersion: "2.0", generatedAt: new Date(nowMs).toISOString(),
  };
}
