import { expect, it } from "vitest";
import { buildBrief } from "../src/engine/brief";
import { cases, evaluated, NOW } from "./fixtures/demo-field-diagnostics";

it("grounds the next step in named blockers, the owner and related work", () => {
  const record = evaluated();
  const brief = buildBrief(record, record.evaluation.score, NOW);
  expect(brief.proposedNextStep).toEqual({
    editedByUser: false,
    text: "Re-scope 'Offline field diagnostics' now that 2 blockers are Done: " +
      "DEMO-2 - Offline sync, DEMO-3 - Diagnostic capture. " +
      "Ask the current assignee to review the proposal. Check for overlap with DEMO-4. " +
      "Decide: reopen, fold into the related work, or close with a note.",
  });
  expect(brief.problem).toEqual({ text: record.problem, sourceUrl: record.url });
  expect(brief.originalBlockers).toHaveLength(2);
  expect(brief.confluenceContext).toHaveLength(1);
  expect(brief.whatChanged.every(entry => entry.sourceUrl.startsWith("https://"))).toBe(true);
  const jiraOnly = evaluated(cases.B);
  expect(buildBrief(jiraOnly, jiraOnly.evaluation.score, NOW).confluenceContext).toEqual([]);
});

it("caps ten evidence entries and five pages while disclosing omitted items", () => {
  const record = evaluated();
  const evaluation = record.evaluation;
  const base = evaluation.signals.find(s => s.kind === "related_work_created");
  if (!base) throw new Error("Missing DEMO-4 creation signal");
  const signals = Array.from({ length: 12 }, (_, i) => ({
    ...base, id: "s-" + i,
    sourceRef: { ...base.sourceRef, key: "DEMO-" + (10 + i), id: String(10 + i),
      url: "https://example.org/browse/DEMO-" + (10 + i) },
  }));
  const pages = Array.from({ length: 6 }, (_, i) => ({
    ...evaluation.confluence.pages[0], id: String(200 + i), url: "https://example.org/pages/" + i,
  }));
  const brief = buildBrief({
    ...record, evaluation: { ...evaluation, signals, confluence: { ...evaluation.confluence, pages } },
  }, evaluation.score, NOW);
  expect(brief.whatChanged).toHaveLength(10);
  expect(brief.whatChanged[9].text).toMatch(/\+4 more$/);
  expect(brief.sourceLinks).toHaveLength(10);
  expect(brief.sourceLinks[9].title).toMatch(/\+12 more$/);
  expect(brief.confluenceContext).toHaveLength(5);
  expect(brief.confluenceContext[4].text).toMatch(/\+1 more$/);
});
