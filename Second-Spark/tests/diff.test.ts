import { expect, it } from "vitest";
import { buildDiffCard } from "../src/engine/diff";
import { cases, NOW } from "./fixtures/demo-field-diagnostics";

it("counts reconstructed open-at-parking blockers in both the summary and rows", () => {
  const full = buildDiffCard(cases.A.idea, NOW);
  expect(full.summary).toBe("2 of 2 blockers that were open when parked are now Done.");
  expect(full.rows).toMatchObject(["DEMO-2", "DEMO-3"].map(key => ({
    key, then: "Open", now: "Done", provenance: "reconstructed", countsTowardScore: true,
  })));
  expect(buildDiffCard(cases.C.idea, NOW).summary).toBe("1 of 2 blockers that were open when parked are now Done.");
});

it("distinguishes prior resolutions from unavailable records", () => {
  const early = buildDiffCard(cases.E.idea, NOW);
  expect(early.summary).toBe("0 of 0 blockers that were open when parked are now Done.");
  expect(early.rows.every(r => r.note === "resolved-before-parking" && !r.countsTowardScore)).toBe(true);
  const idea = cases.A.idea;
  const hidden = buildDiffCard({ ...idea, blockers: [{
    ...idea.blockers[0], nowState: "unknown", thenState: "unknown", thenProvenance: "unknown",
  }] }, NOW);
  expect(hidden.rows[0]).toMatchObject({ note: "unavailable", now: "Unknown", countsTowardScore: false });
});
