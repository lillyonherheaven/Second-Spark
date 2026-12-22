import type { Blocker, Idea, ScoreComponent, Signal, SparkScore } from "../types/domain";
import { isProvable, resolvedProvable } from "./spark-score";

export function needsHumanReview(idea: Idea, score = idea.evaluation?.score) {
  return !score?.pass && (!!idea.evaluation?.currentRelated.length || !!idea.relatedCandidates?.length) &&
    (!idea.blockers.length || idea.blockers.some(b => b.nowState === "unknown" || b.thenState === "unknown"));
}

export function blockerSummary(idea: Idea) {
  const total = idea.blockers.filter(isProvable).length;
  return resolvedProvable(idea).length + " of " + total + " blockers that were open when parked are now Done.";
}

export function resolutionSentence(blocker: Blocker) {
  if (blocker.nowState !== "resolved") return "";
  const by = blocker.resolvedBy?.displayName;
  return by ? by + " resolved " + blocker.key + "." : blocker.key + " is Done.";
}

export function explainComponent(
  component: ScoreComponent, score: SparkScore, idea: Idea, signals: readonly Signal[], nowMs: number,
): string {
  switch (component.name) {
    case "B": return blockerSummary(idea);
    case "O": {
      const count = idea.evaluation?.currentRelated.length;
      const detail = count ? " Related issues checked: " + count + "." : "";
      return "Overlap uses exact component and label matches with resolved blockers and related work." + detail;
    }
    case "M": {
      if (!signals.length) return "No signals were recorded.";
      const latest = Math.max(...signals.map(s => Date.parse(s.observedAt)).filter(t => t <= nowMs));
      const age = Math.floor((nowMs - latest) / 86_400_000);
      const detail = Number.isFinite(age)
        ? " The latest was observed " + (age === 0 ? "today" : age === 1 ? "1 day ago" : age + " days ago") + "." : "";
      return "Signals considered: " + Math.min(signals.length, 5) + "." + detail;
    }
    case "X":
      if (score.mode === "jira-only") {
        if (idea.evaluation?.confluence.configured && !idea.evaluation.confluence.available) {
          return "Confluence could not be read. Maximum reachable score is 85.";
        }
        return "Not available: no Confluence space configured. Maximum reachable score is 85.";
      }
      return component.value === 1 ? "At least two matching Confluence pages changed after parking."
        : component.value > 0 ? "One matching Confluence page changed after parking."
        : "No matching Confluence page update was verified after parking.";
    case "R": {
      const sentences = [];
      if (idea.blockers.length && idea.blockers.every(b => b.nowState === "resolved")) {
        sentences.push("All blockers are Done.");
      }
      if (idea.ownerAccountId) sentences.push("The idea has an assignee.");
      sentences.push({
        section: "Both problem and solution have labeled sections.",
        heuristic: "Part of the description was inferred from paragraphs.",
        "summary-only": "Only the issue summary was available.",
      }[idea.extractionMethod]);
      return sentences.join(" ");
    }
  }
}

export function explainGates(gates: SparkScore["gates"]) {
  return {
    G1: gates.G1 ? "At least one blocker was open when parked." : "No open blocker could be established at parking.",
    G2: gates.G2 ? "At least one of those blockers is now Done." : "No qualifying blocker is now Done.",
    G3: gates.G3 ? "Every signal has a source link." : "At least one signal and links for every signal are required.",
    G4: gates.G4 ? "The idea is eligible to appear." : "The idea is suppressed.",
    G5: gates.G5 ? "The score meets the 60-point threshold." : "The score is below 60.",
  };
}
