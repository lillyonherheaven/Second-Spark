import { expect, it } from "vitest";
import { generateCandidates } from "../src/engine/candidates";
import { idea } from "./fixtures/records";

function issue(key: string, summary: string, labels: string[] = []) {
  return { key, fields: { summary, labels } };
}

it("requires two distinct terms or a phrase and ranks by count then key", () => {
  const matches = generateCandidates([idea], [
    issue("SP-5", "copying or export"), issue("SP-4", "Manual export"),
    issue("SP-6", "Export export"), issue("SP-8", "Manual copying export"),
  ]);
  expect(matches.map(m => m.key)).toEqual(["SP-8", "SP-4", "SP-5"]);
  expect(matches[0].label).toBe("Related by shared terms (not proof)");
  expect(matches[1].sharedPhrases).toEqual([]);
  const phrase = generateCandidates([idea], [
    issue("SP-3", "CSV export"), issue("SP-4", "Export CSV"),
  ], { frequentTerms: new Set(["export"]) });
  expect(phrase).toMatchObject([{ key: "SP-3", sharedTerms: ["csv"], sharedPhrases: ["csv export"] }]);
});

it("excludes the idea, blockers, dormant ideas and reserved metadata", () => {
  const title = "CSV export";
  expect(generateCandidates([idea], [
    issue("SP-1", title), issue("SP-2", title), issue("SP-3", title, ["second-spark-dormant"]),
    issue("SP-4", title), issue("SP-5", "", ["second-spark-csv-export"]),
  ], { dormantKeys: ["SP-4"] })).toEqual([]);
});

it("keeps ten per idea and spends at most 400 eligible comparisons across the run", () => {
  const issues = Array.from({ length: 401 }, (_, i) => issue("AB-" + i, "Manual export"));
  issues[400] = issue("AB-400", "Manual copying CSV export");
  const matches = generateCandidates([idea, { ...idea, jiraKey: "XY-1", id: "idea-9" }], issues);
  expect(matches).toHaveLength(10);
  expect(matches.every(m => m.ideaId === idea.id && m.key !== "AB-400")).toBe(true);
});
