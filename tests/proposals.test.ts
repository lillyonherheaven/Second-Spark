import { beforeEach, expect, it, vi } from "vitest";
import { briefHash, proposalId } from "../src/engine/proposal-builder";
import { createProposal, updateBriefNextStep } from "../src/resolvers/proposals.resolver";
import { assertValid, validateProposalWrite } from "../src/storage/schemas";
import type { Idea, IdeaDecision, RevivalProposal } from "../src/types/domain";
import { evaluated, NOW } from "./fixtures/demo-field-diagnostics";

let idea: Idea | undefined;
let decision: IdeaDecision | undefined;
let saved: RevivalProposal | undefined;
vi.mock("../src/storage/repository", () => ({
  getIdea: async () => idea, getDecision: async () => decision, getProposal: async () => saved,
  saveProposal: async (value: RevivalProposal, expected: string | null) => {
    expect(saved?.state ?? null).toBe(expected);
    assertValid(validateProposalWrite, value);
    saved = value;
  },
}));

beforeEach(() => {
  idea = structuredClone(evaluated());
  saved = decision = undefined;
});
const request = { ideaId: evaluated().id };

it("returns the same proposal and preserves user edits on a subsequent draft", async () => {
  const proposal = await createProposal(request, NOW);
  if ("ok" in proposal) throw new Error(proposal.message);
  expect(proposal).toMatchObject({ state: "draft", id: proposalId(evaluated()), brief: { schemaVersion: 1 } });
  const text = "Review the offline capture path.";
  expect(await updateBriefNextStep({ proposalId: proposal.id, text }, NOW + 1)).toMatchObject({
    ok: true, brief: { proposedNextStep: { text, editedByUser: true } },
  });
  expect(saved?.briefHash).toBe(briefHash(saved!.brief));
  expect(saved?.briefHash).not.toBe(proposal.briefHash);
  expect(await createProposal(request, NOW + 2)).toEqual(saved);
});

it("rebuilds stale drafts only after a new passing analysis and keeps the owner's edit", async () => {
  const draft = await createProposal(request, NOW);
  if ("ok" in draft) throw new Error(draft.message);
  await updateBriefNextStep({ proposalId: draft.id, text: "Review the packet." }, NOW + 1);
  saved!.stale = true;
  expect(await createProposal(request, NOW + 2)).toMatchObject({ stale: true });
  idea!.evaluation!.evaluatedAt = new Date(NOW + 3).toISOString();
  const refreshed = await createProposal(request, NOW + 4);
  expect(refreshed).not.toHaveProperty("stale");
  expect(refreshed).toMatchObject({ id: draft.id, brief: { proposedNextStep: { text: "Review the packet." } } });
});

it("requires an eligible, unsuppressed idea", async () => {
  decision = { schemaVersion: 1, ...request, visibility: "dismissed", history: [], updatedAt: new Date(NOW).toISOString() };
  expect(await createProposal(request, NOW)).toMatchObject({ code: "SUPPRESSED" });
  decision = undefined;
  idea!.evaluation!.score.pass = false;
  expect(await createProposal(request, NOW)).toMatchObject({ code: "NOT_ELIGIBLE" });
  idea = undefined;
  expect(await createProposal(request, NOW)).toMatchObject({ code: "NOT_FOUND" });
  expect(saved).toBeUndefined();
});

it("validates edits and permits only drafts", async () => {
  const edit = (text: string) => updateBriefNextStep({ proposalId: proposalId(evaluated()), text }, NOW);
  for (const value of ["", " ", "bad\nline", "a\u007fb", "x".repeat(501)]) {
    expect(await edit(value)).toMatchObject({ code: "VALIDATION" });
  }
  expect(await edit("OK")).toMatchObject({ code: "NOT_FOUND" });
  await createProposal(request, NOW);
  expect(await edit("x".repeat(500))).toMatchObject({ ok: true });
  saved!.state = "creating";
  expect(await edit("Too late")).toMatchObject({ code: "STATE" });
});
