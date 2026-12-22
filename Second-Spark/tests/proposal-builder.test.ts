import { expect, it } from "vitest";
import { createHash } from "node:crypto";
import { buildBrief } from "../src/engine/brief";
import { briefHash, buildProposal, dedupeKey, proposalId, stampFor } from "../src/engine/proposal-builder";
import { validateProposalWrite } from "../src/storage/schemas";
import { cases, evaluated, NOW } from "./fixtures/demo-field-diagnostics";

it("derives a stable label-safe proposal ID from the sorted qualifying resolution events", () => {
  const idea = evaluated();
  const expected = createHash("sha256")
    .update("DEMO-2@2026-12-18T10:00:00Z|DEMO-3@2026-12-19T09:00:00Z").digest("hex").slice(0, 8);
  expect(proposalId(idea)).toBe("p-idea-1-" + expected);
  expect(proposalId({ ...idea, blockers: [...idea.blockers].reverse() })).toBe(proposalId(idea));
  expect(proposalId(cases.C.idea)).not.toBe(proposalId(idea));
  const [first, second] = idea.blockers;
  const again = { ...second, resolvedAt: "2026-12-20T11:00:00Z" };
  expect(proposalId({ ...idea, blockers: [first, again] })).not.toBe(proposalId(idea));
  expect(dedupeKey(idea.id, again)).not.toBe(dedupeKey(idea.id, second));
  expect(proposalId(cases.E.idea)).toBe(proposalId({ ...idea, blockers: [] }));
});

it("repeats the same draft byte for byte and changes its brief hash on edits only", () => {
  const idea = evaluated();
  const brief = buildBrief(idea, idea.evaluation.score, NOW);
  const draft = buildProposal(idea, brief, NOW);
  expect(JSON.stringify(buildProposal(idea, brief, NOW))).toBe(JSON.stringify(draft));
  expect(validateProposalWrite(draft)).toBe(true);
  expect(draft.createdAt).toBe("2026-12-20T12:00:00.000Z");
  expect(briefHash({ ...brief, problem: { sourceUrl: brief.problem.sourceUrl, text: brief.problem.text } }))
    .toBe(draft.briefHash);
  const edit = buildProposal(idea, { ...brief, proposedNextStep: { editedByUser: true, text: "Review sync" } }, NOW);
  expect(edit.id).toBe(draft.id);
  expect(edit.briefHash).not.toBe(draft.briefHash);
  expect(stampFor(idea, draft)).toBe("WORTH REOPENING");
  expect(stampFor(idea, { ...draft, state: "created" })).toBe("ALREADY REVIVED");
});
