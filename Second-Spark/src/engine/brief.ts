import { LIMITS, type BriefEvidence, type Idea, type RevivalBrief, type SourceRef, type SparkScore } from "../types/domain";
import { needsHumanReview, resolutionSentence } from "./explanations";
import { isProvable, resolvedProvable } from "./spark-score";

function list(values: string[]) {
  const shown = values.slice(0, 10).join(", ");
  return values.length > 10 ? shown + " +" + (values.length - 10) + " more" : shown;
}

function capped<T>(entries: T[], annotate: (last: T, suffix: string) => T, limit = 10) {
  const shown = entries.slice(0, limit);
  if (entries.length > limit) {
    shown[limit - 1] = annotate(shown[limit - 1], " +" + (entries.length - limit) + " more");
  }
  return shown;
}

function evidenceList(entries: BriefEvidence[], limit = 10) {
  return capped(entries, (last, suffix) => ({ ...last, text: last.text + suffix }), limit);
}

function distinctRefs(refs: SourceRef[]) {
  const seen = new Set<string>();
  return refs.filter(ref => {
    if (!ref.url || seen.has(ref.url)) return false;
    seen.add(ref.url);
    return true;
  });
}

export function buildBrief(idea: Idea, score: SparkScore, _nowMs: number): RevivalBrief {
  const resolved = resolvedProvable(idea);
  const related = idea.evaluation?.currentRelated ?? [];
  const pages = score.mode === "full" ? idea.evaluation?.confluence.pages ?? [] : [];
  const next = ["Re-scope '" + idea.title + "'" + (resolved.length
    ? " now that " + resolved.length + (resolved.length === 1 ? " blocker is" : " blockers are") +
      " Done: " + list(resolved.map(b => b.key + " - " + b.ref.title)) : "") + "."];
  next.push(idea.ownerAccountId ? "Ask the current assignee to review the proposal." : "Identify an owner for the review.");
  if (related.length) {
    next.push("Check for overlap with " + list(related.map(({ ref }) => ref.key ?? ref.title)) + ".");
  }
  next.push("Decide: reopen, fold into the related work, or close with a note.");

  const originalBlockers = idea.blockers.filter(isProvable).map(b => ({
    text: b.key + " - " + b.ref.title, sourceUrl: b.ref.url,
  }));
  const changes = resolved.map(b => ({ text: resolutionSentence(b), sourceUrl: b.ref.url }));
  for (const signal of idea.evaluation?.signals ?? []) {
    const ref = signal.sourceRef;
    if (signal.kind !== "related_work_created" && signal.kind !== "related_work_updated") continue;
    const action = signal.kind === "related_work_created" ? " was created." : " was updated.";
    changes.push({ text: (ref.key ?? ref.title) + action, sourceUrl: ref.url });
  }
  const notVerified = idea.blockers.flatMap(b => {
    if (b.nowState === "unknown") return [b.key + ": current status unavailable."];
    if (b.thenState === "unknown") return [b.key + ": status at parking unknown."];
    if (b.thenProvenance === "inferred") return [b.key + ": status at parking inferred."];
    return [];
  });
  const sources = distinctRefs([
    ...idea.sourceRefs, ...idea.blockers.map(b => b.ref), ...related.map(r => r.ref),
    ...pages, ...(idea.evaluation?.signals.map(s => s.sourceRef) ?? []),
  ]);
  return {
    schemaVersion: 1, problem: { text: idea.problem, sourceUrl: idea.url },
    originalBlockers: evidenceList(originalBlockers), whatChanged: evidenceList(changes),
    confluenceContext: evidenceList(pages.map(page => ({ text: page.title, sourceUrl: page.url })),
      LIMITS.confluenceContext),
    proposedNextStep: { text: next.join(" "), editedByUser: false },
    sourceLinks: capped(sources, (last, suffix) => ({
      ...last, title: last.title.slice(0, 1024 - suffix.length) + suffix,
    })),
    notVerified: capped(notVerified, (last, suffix) => last + suffix),
    scoreLine: needsHumanReview(idea, score) ? "Needs a human review."
      : "Spark score: " + score.value + "/100 (" + score.band + ").",
  };
}
