import { expect, it } from "vitest";
import {
  assertUnder240KiB, assertValid, validateDecision, validateEnvelope, validateIdea, validateProposal,
} from "../src/storage/schemas";
import { at, idea, proposal } from "./fixtures/records";

it("accepts a valid idea and rejects missing, unknown or malformed fields", () => {
  const { title, ...missing } = idea;
  assertValid(validateIdea, idea);
  for (const invalid of [
    missing, { ...idea, extra: true }, { ...idea, schemaVersion: 1 },
    { ...idea, createdAt: "yesterday" }, { ...idea, title: title.repeat(1000) },
    { ...idea, blockers: [{ ...idea.blockers[0], extra: true }] },
  ]) expect(validateIdea(invalid)).toBe(false);
  expect(() => assertValid(validateIdea, missing)).toThrowError(
    expect.objectContaining({ code: "SCHEMA_INVALID", message: expect.stringContaining("title") }),
  );
});

it("caps blockers at ten", () => {
  const blockers = Array(10).fill(idea.blockers[0]);
  expect(validateIdea({ ...idea, blockers })).toBe(true);
  expect(validateIdea({ ...idea, blockers: [...blockers, blockers[0]] })).toBe(false);
});

it("bounds inline signals and current related work", () => {
  const ref = idea.sourceRefs[0];
  const signal = {
    schemaVersion: 1, id: "s", ideaId: idea.id, kind: "blocker_resolved",
    sourceRef: ref, observedAt: at, weight: 1, evidence: "Done",
  };
  const related = { ref, labels: [], components: [] };
  const check = (signals: number, relatedCount: number) => validateIdea({
    ...idea, evaluation: {
      evaluatedAt: at, score: proposal.score, signals: Array(signals).fill(signal),
      currentRelated: Array(relatedCount).fill(related),
      confluence: { configured: false, available: false, pages: [] },
    },
  });
  expect(check(20, 10)).toBe(true);
  expect(check(21, 10)).toBe(false);
  expect(check(20, 11)).toBe(false);
});

it("requires an eight-digit hexadecimal hash and at most five context entries", () => {
  expect(validateProposal(proposal)).toBe(true);
  expect(validateProposal({ ...proposal, briefHash: "1234567z" })).toBe(false);
  expect(validateProposal({ ...proposal, brief: {
    ...proposal.brief, confluenceContext: Array(6).fill(proposal.brief.problem),
  } })).toBe(false);
});

it("checks decision history and the envelope separately", () => {
  const event = { visibility: "visible", accountId: "123", at };
  const payload = {
    schemaVersion: 1, ideaId: idea.id, updatedAt: at, visibility: "visible",
    history: Array(20).fill(event),
  };
  expect(validateDecision(payload)).toBe(true);
  expect(validateDecision({ ...payload, history: [...payload.history, event] })).toBe(false);
  const envelope = { schemaVersion: 1, recordId: idea.id, createdAt: at, updatedAt: at, payload };
  expect(validateEnvelope(envelope)).toBe(true);
  expect(validateEnvelope({ ...envelope, extra: 1 })).toBe(false);
});

it("measures the serialized UTF-8 byte length", () => {
  const limit = 240 * 1024;
  assertUnder240KiB("a".repeat(limit - 1));
  expect(() => assertUnder240KiB("a".repeat(limit))).toThrow();
  expect(() => assertUnder240KiB("a".repeat(limit + 1))).toThrow();
  expect(() => assertUnder240KiB(JSON.stringify("é".repeat(limit / 2)))).toThrow();
});
