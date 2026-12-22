import { describe, expect, it } from "vitest";
import type { Blocker, Idea, IdeaDecision, Signal } from "../src/types/domain";
import { sparkScore, type Input } from "../src/engine/spark-score";
import { buildBreakdown } from "../src/engine/breakdown";
import { buildDiffCard } from "../src/engine/diff";
import { freshness } from "../src/engine/freshness";
import { visibility, isSuppressed } from "../src/engine/visibility";
import { extract } from "../src/engine/extract";
import { buildBrief } from "../src/engine/brief";
import { buildIdeaListItem, buildProposal, briefHash, dedupeKey, proposalId, stampFor } from "../src/engine/proposal-builder";
import { validateDecision, validateIdeaWrite, validateProposalWrite } from "../src/storage/schemas";
import { idea as original, at } from "./fixtures/records";

const now = Date.parse(at);
const ago = (days: number) => new Date(now - days * 86_400_000).toISOString();
const done: Blocker = {
  ...original.blockers[0], thenState: "unresolved", thenProvenance: "reconstructed",
  resolvedAt: at, components: ["DATA"], labels: ["csv", "second-spark-demo"],
};
const idea: Idea = {
  ...original, shelvedAt: ago(100), blockers: [done], ownerAccountId: "abc",
  tags: ["CSV", "csv"], components: ["Data"],
};
const signal: Signal = {
  id: "s1", ideaId: idea.id, kind: "blocker_resolved", sourceRef: done.ref, observedAt: at,
  weight: 0.85, evidence: "SP-2 is Done.", schemaVersion: 1,
};
const page = {
  ref: { product: "confluence" as const, id: "31", url: "https://example.org/page", title: "Plan", updatedAt: at },
  raw: "SP-2",
};
const input: Input = {
  idea, nowMs: now, signals: [signal], currentRelated: [], confluenceAvailable: true, suppressed: false,
  confluenceKeyPages: [page, page, { ...page, ref: { ...page.ref, id: "32" }, raw: "SP-21" },
    { ...page, ref: { ...page.ref, id: "33", updatedAt: ago(100) } }],
};

function evaluate(data: Input): Idea {
  return { ...data.idea, evaluation: {
    evaluatedAt: at, score: sparkScore(data), signals: [...data.signals],
    currentRelated: [...data.currentRelated],
    confluence: { available: true, configured: true, pages: [page.ref] },
  } };
}

describe("score and breakdown", () => {
  it("uses weighted points, exact sets, distinct post-parking pages, gates and confidence", () => {
    const score = sparkScore(input);
    expect(score).toMatchObject({
      value: 90, band: "strong", confidence: 0.94, mode: "full", generatedAt: at, pass: true,
      gates: { G1: true, G2: true, G3: true, G4: true, G5: true },
    });
    expect(score.components.map(c => c.contribution)).toEqual([40, 15, 12.75, 7.5, 15]);
    const half = sparkScore({ ...input, currentRelated: [
      { ref: done.ref, labels: ["other"], components: ["Database"] },
    ] });
    expect(half.components[1].value).toBe(0.5);
    expect(sparkScore({ ...input, suppressed: true })).toMatchObject({ pass: false, gates: { G4: false } });
    const unlinked = { ...signal, sourceRef: { ...signal.sourceRef, url: " " } };
    expect(sparkScore({ ...input, signals: [signal, unlinked] }).gates.G3).toBe(false);
  });

  it("keeps unknowns out of provable counts, retains inferred open blockers and handles empty sets", () => {
    const mixed: Idea = { ...idea, blockers: [done, {
      ...done, key: "SP-3", nowState: "unresolved", thenProvenance: "inferred",
    }, original.blockers[0]] };
    const score = sparkScore({ ...input, idea: mixed });
    expect(score.components[0].value).toBe(0.5);
    expect(score.confidence).toBe(0.74);
    const empty = sparkScore({ ...input, idea: { ...original, blockers: [] }, signals: [], confluenceAvailable: false });
    expect(empty).toMatchObject({ confidence: 0.1, value: 4, band: "quiet", pass: false,
      gates: { G1: false, G2: false, G3: false, G4: true, G5: false } });
    const view = buildBreakdown(empty, original, [], now);
    expect(view.rows[3].explanation).toBe("Not available: no Confluence space configured. Maximum reachable score is 85.");
  });

  it("requires a matching page key and timestamp and caps X at two distinct pages", () => {
    const anonymous = { ...page.ref, id: "34" };
    const other = { ...anonymous, excerpt: "SP-1" };
    const withoutText = sparkScore({ ...input, confluenceKeyPages: [anonymous] });
    expect(withoutText.components[3].value).toBe(0);
    const full = sparkScore({ ...input, confluenceKeyPages: [page, other, { ...other, id: "35" }] });
    expect(full.components[3].value).toBe(1);
    const open = { ...done, nowState: "unresolved" as const };
    expect(sparkScore({ ...input, idea: { ...idea, blockers: [open] } }).components[3].value).toBe(0);
  });

  it("reconciles displayed cents at integer rounding boundaries without changing stored components", () => {
    const weights = Array.from({ length: 201 }, (_, i) => i / 200);
    weights.push(1.1651 / 15); // 44.4984 raw points becomes 44.50 if rounded independently.
    for (const weight of weights) {
      const data = { ...input, idea: { ...idea, blockers: [done, ...Array(2).fill({
        ...done, nowState: "unresolved", thenProvenance: "inferred",
      })] }, signals: [{ ...signal, weight }] };
      const score = sparkScore(data);
      const rows = buildBreakdown(score, data.idea, data.signals, now);
      expect(rows.rows.reduce((n, r) => n + r.points, 0)).toBe(rows.totalUnrounded);
      expect(Math.round(rows.totalUnrounded)).toBe(score.value);
      expect(rows.rows.every(r => Number(r.points.toFixed(2)) === r.points && r.headroom >= 0)).toBe(true);
    }
  });
});

it("explains excluded blockers in the diff", () => {
  const card = buildDiffCard({ ...idea, blockers: [done,
    { ...done, key: "SP-3", thenState: "resolved" }, original.blockers[0]] }, now);
  expect(card.summary).toBe("1 of 1 blockers that were open when parked are now Done.");
  expect(card.rows).toMatchObject([{ countsTowardScore: true, resolvedBy: done.resolvedBy },
    { countsTowardScore: false, note: "resolved-before-parking" },
    { countsTowardScore: false, note: "unavailable" }]);
});

it("uses whole days and stable UTC month labels", () => {
  const evaluated = evaluate(input);
  expect(freshness(evaluated, now)).toMatchObject({ unblocked: "Unblocked today", checked: "Checked today" });
  for (const [days, status] of [[1.99, "fresh"], [2, "aging"], [7, "aging"], [8, "stale"]] as const) {
    expect(freshness(evaluated, now + days * 86400000).status).toBe(status);
  }
  expect(freshness(evaluated, now + 86400000).unblocked).toBe("Unblocked 1 day ago");
  expect(freshness(evaluated, now + 60 * 86400000)).toMatchObject({
    unblocked: "Unblocked Dec 20", checked: "Checked 60 days ago. Run analysis",
  });
  expect(freshness(original, now).unblocked).toBe("Unblocked: date unknown");
});

it("only revives not_priority with strictly newer evidence and honors snoozes and rejected labels", () => {
  const decision: IdeaDecision = {
    schemaVersion: 1, ideaId: idea.id, visibility: "dismissed", updatedAt: ago(1), history: [],
    dismissed: { reason: "not_priority", atBlockerResolvedAt: ago(1) },
  };
  expect(validateDecision(decision)).toBe(true);
  expect(visibility(idea, decision, now)).toBe("visible");
  for (const reason of ["outdated", "duplicate"] as const) {
    expect(visibility(idea, { ...decision, dismissed: { reason } }, now)).toBe("dismissed");
  }
  expect(visibility(idea, { ...decision, dismissed: { reason: "not_priority", atBlockerResolvedAt: at } }, now))
    .toBe("dismissed");
  const snooze = { ...decision, visibility: "snoozed" as const, snoozedUntil: ago(-1) };
  expect(visibility(idea, snooze, now)).toBe("snoozed");
  expect(visibility(idea, snooze, now + 86400000)).toBe("visible");
  const { rejected, tags } = extract({ fields: { labels: ["Second-Spark-Rejected"] } });
  expect(tags).toEqual([]);
  expect(isSuppressed({ ...idea, rejected, tags }, undefined, now)).toBe(true);
  expect(validateIdeaWrite({ ...idea, rejected })).toBe(true);
});

it("builds a schema-valid draft and hashes sorted facts independently of input order", () => {
  const record = evaluate(input);
  const brief = buildBrief(record, sparkScore(input), now);
  expect(brief.proposedNextStep.text).toContain("Re-scope 'Export' now that 1 blocker is Done: SP-2 - Export");
  expect(brief.proposedNextStep.text).toMatch(/Decide: reopen, fold into the related work, or close with a note\.$/);
  expect(brief.proposedNextStep.text).not.toContain(at);
  const draft = buildProposal(record, brief, now);
  expect(validateProposalWrite(draft)).toBe(true);
  expect(draft.id).toMatch(/^p-idea-1-[0-9a-f]{8}$/);
  expect(draft.briefHash).toBe(briefHash({ ...brief, problem: { sourceUrl: idea.url, text: idea.problem } }));
  expect(draft.briefHash).not.toBe(briefHash({ ...brief, scoreLine: "edited" }));
  const other = { ...done, key: "SP-3" };
  expect(proposalId({ ...idea, blockers: [done, other] })).toBe(proposalId({ ...idea, blockers: [other, done] }));
  expect(proposalId({ ...idea, blockers: [done, done] })).toBe(draft.id);
  expect(dedupeKey(idea.id, done)).not.toBe(dedupeKey(idea.id, { ...done, resolvedAt: ago(2) }));
  expect(stampFor(record, { ...draft, state: "created" })).toBe("ALREADY REVIVED");
  expect(stampFor(record, draft)).toBe("WORTH REOPENING");
});

it("prioritizes human review over new evidence and omits the list score", () => {
  const review = evaluate({ ...input, suppressed: true,
    idea: { ...idea, rejected: true, blockers: [done, original.blockers[0]] },
    currentRelated: [{ ref: done.ref, labels: [], components: [] }],
  });
  const item = buildIdeaListItem(review, undefined, undefined, now);
  expect(item.stamp).toBe("NEEDS A HUMAN REVIEW");
  expect(item).not.toHaveProperty("score");
  expect(buildBrief(review, sparkScore({ ...input, suppressed: true }), now).scoreLine).not.toMatch(/\d/);
  expect(stampFor(evaluate({ ...input, suppressed: true }))).toBe("NEW EVIDENCE");
  expect(stampFor(original)).toBeUndefined();
});

it("caps brief evidence with overflow counts without changing source records", () => {
  const related = Array.from({ length: 10 }, (_, i) => ({
    ref: { ...done.ref, id: String(i + 3), key: "SP-" + (i + 3), url: "https://example.org/" + i },
    components: [], labels: [],
  }));
  const record = evaluate({ ...input, currentRelated: related });
  const brief = buildBrief(record, sparkScore(input), now);
  expect(brief.sourceLinks).toHaveLength(10);
  expect(brief.sourceLinks[9].title).toMatch(/\+3 more$/);
  expect(related[7].ref.title).toBe(done.ref.title);
  expect(brief.proposedNextStep.text).toContain("Check for overlap with SP-3");
});

it("excludes an observed but currently unreadable blocker from B and the diff", () => {
  const hidden: Blocker = { ...done, key: "SP-3", statusCategory: "unknown",
    nowState: "unknown", thenProvenance: "observed", resolvedAt: undefined };
  const mixed = { ...idea, blockers: [done, hidden] };
  expect(sparkScore({ ...input, idea: mixed }).components[0].value).toBe(1);
  expect(buildDiffCard(mixed, now).rows[1].countsTowardScore).toBe(false);
  expect(buildDiffCard(mixed, now).summary).toMatch(/^1 of 1 /);
  expect(sparkScore({ ...input, idea: { ...idea, blockers: [hidden] } }).gates.G1).toBe(false);
});

it("blocks G2 inside scoring despite a fallback parking date", () => {
  expect(sparkScore({ ...input, idea: { ...idea, historyReadable: false } }))
    .toMatchObject({ gates: { G2: false }, pass: false });
});

it("explains failed Confluence reads separately from an unconfigured space", () => {
  const data = evaluate({ ...input, confluenceAvailable: false });
  const ev = data.evaluation!;
  ev.confluence = { configured: true, available: false, pages: [] };
  const text = () => buildBreakdown(ev.score, data, ev.signals, now).rows[3].explanation;
  expect(text()).toContain("could not be read");
  ev.confluence.configured = false;
  expect(text()).toContain("no Confluence space configured");
});
