import { createHash } from "node:crypto";
import type {
  Blocker, Idea, IdeaDecision, IdeaListItem, RevivalBrief, RevivalProposal, RevivalStamp,
} from "../types/domain";
import { AppError } from "../types/errors";
import { blockerSummary, needsHumanReview } from "./explanations";
import { freshness } from "./freshness";
import { isProvable, resolvedProvable } from "./spark-score";
import { latestResolutionMs, visibility, withCurrentDecision } from "./visibility";

export type { RevivalStamp } from "../types/domain";

function hash8(text: string) {
  return createHash("sha256").update(text).digest("hex").slice(0, 8);
}

// Recursively order object fields. Array order is significant to the displayed brief.
export function briefHash(brief: RevivalBrief) {
  return hash8(JSON.stringify(brief, (_key, value: unknown) => {
    if (value === null || typeof value !== "object" || Array.isArray(value)) return value;
    return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
  }));
}

function resolutionKey(b: Blocker) {
  return b.key + "@" + (b.resolvedAt ?? "");
}

export function dedupeKey(ideaId: Idea["id"], blocker: Blocker) {
  return ideaId + ":" + resolutionKey(blocker);
}

// The ID covers resolved events only. Bind the full reviewed membership separately.
export function blockerFingerprint(blockers: readonly Blocker[]) {
  const entries = blockers.map(b => JSON.stringify([b.key, b.discovery, b.linkType ?? null])).sort();
  return createHash("sha256").update(JSON.stringify(entries)).digest("hex");
}

export function proposalId(idea: Idea) {
  const keys = new Set(resolvedProvable(idea).map(resolutionKey));
  const suffix = hash8([...keys].sort().join("|"));
  return "p-" + idea.id.toLowerCase().replace(/[^a-z0-9-]/g, "-") + "-" + suffix;
}

export function buildProposal(idea: Idea, brief: RevivalBrief, nowMs: number): RevivalProposal {
  const score = idea.evaluation?.score;
  if (!score) throw new AppError("VALIDATION", "Evaluate the idea before drafting a proposal.");
  const at = new Date(nowMs).toISOString();
  return {
    schemaVersion: 3, id: proposalId(idea), ideaId: idea.id, state: "draft", title: idea.title,
    problemThen: brief.problem.text, whyNow: blockerSummary(idea),
    evidenceNow: brief.whatChanged.map(entry => entry.text),
    suggestedNextSteps: [brief.proposedNextStep.text], score, evidenceRefs: brief.sourceLinks,
    blockerFingerprint: blockerFingerprint(idea.blockers),
    brief, briefHash: briefHash(brief), createdAt: at, updatedAt: at,
  };
}

export function stampFor(idea: Idea, proposal?: RevivalProposal | null): RevivalStamp | undefined {
  if (proposal?.state === "created") return "ALREADY REVIVED";
  if (idea.evaluation?.score.pass) return "WORTH REOPENING";
  if (needsHumanReview(idea)) return "NEEDS A HUMAN REVIEW";
  if (latestResolutionMs(idea) > Date.parse(idea.shelvedAt ?? "")) return "NEW EVIDENCE";
  return undefined;
}

export function buildIdeaListItem(
  idea: Idea, proposal: RevivalProposal | undefined, decision: IdeaDecision | undefined, nowMs: number,
): IdeaListItem {
  idea = withCurrentDecision(idea, decision, nowMs);
  const stamp = stampFor(idea, proposal);
  const state = visibility(idea, decision, nowMs);
  const diffSummary = !idea.blockers.length ? "No blockers were recorded."
    : !idea.blockers.some(isProvable) ? "No blockers were verified as open when parked."
    : blockerSummary(idea);
  return {
    id: idea.id, jiraKey: idea.jiraKey, title: idea.title, status: idea.status,
    diffSummary, ...(idea.demo && { demo: true }),
    visibility: state, freshness: freshness(idea, nowMs), shelvedAt: idea.shelvedAt,
    ...(state === "snoozed" && { snoozedUntil: decision?.snoozedUntil }),
    ...(state === "dismissed" && {
      dismissReason: decision?.dismissed?.reason ?? decision?.reason,
      dismissedAt: decision?.dismissed?.at ?? decision?.updatedAt ?? idea.dismissedAt,
    }),
    ...(stamp && { stamp }),
    ...(stamp !== "NEEDS A HUMAN REVIEW" && idea.evaluation && { score: idea.evaluation.score }),
  };
}
