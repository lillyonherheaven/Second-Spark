import { expect, it } from "vitest";
import { migrateIdea, migrateProposal } from "../src/storage/migrations";
import { validateIdea, validateIdeaWrite, validateProposal, validateProposalWrite } from "../src/storage/schemas";
import { idea, proposal } from "./fixtures/records";

it("reads v2 ideas and preserves every field during upgrade", () => {
  const old = Object.freeze({ ...idea, schemaVersion: 2 } as const);
  expect(validateIdea(old)).toBe(true);
  expect(validateIdeaWrite(old)).toBe(false);
  const next = migrateIdea(old);
  expect(next).toStrictEqual(idea);
  expect(validateIdeaWrite(next)).toBe(true);
  expect(migrateIdea(next)).toStrictEqual(next);
});

it("preserves legacy proposal data but blocks writes until the brief is rebuilt", () => {
  const { brief, briefHash, ...rest } = proposal;
  const old = Object.freeze({ ...rest, schemaVersion: 2 } as const);
  expect(validateProposal(old)).toBe(true);
  expect(validateProposalWrite(old)).toBe(false);
  const result = migrateProposal(old);
  expect(result.needsBriefRebuild).toBe(true);
  expect(result.proposal.brief).toBeUndefined();
  expect(result.proposal).toStrictEqual(rest);
  expect(validateProposal(result.proposal)).toBe(false);
  expect(validateProposalWrite({ ...result.proposal, brief, briefHash })).toBe(true);
});

it("keeps a complete brief intact", () => {
  expect(migrateProposal(proposal)).toStrictEqual({ needsBriefRebuild: false, proposal });
});
