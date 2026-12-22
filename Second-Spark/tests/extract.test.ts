import { expect, it } from "vitest";
import { extract } from "../src/engine/extract";
import type { JiraIssueFields } from "../src/types/jira";

function read(description: string | null, fields: JiraIssueFields = {}) {
  return extract({ id: "42", key: "SP-1", fields: { summary: "Export", description, ...fields } });
}

it("maps inline sections and metadata, removing internal labels", () => {
  const result = read("Pain point: Slow  export\nMore text\nProposal – Queue it\nOutcome:\nCost", {
    labels: ["Z", "second-spark-demo", "second-spark-dormant", "second-spark-other", "A"],
    components: [{ name: "Data" }], assignee: { accountId: "a" },
    creator: { accountId: "b" }, resolution: { name: "Deferred" },
  });
  expect(result).toMatchObject({
    extractionMethod: "section", problem: "Slow export\nMore text", proposedSolution: "Queue it",
    rejectionNote: "Cost", ownerAccountId: "a", authorAccountId: "b", resolutionName: "Deferred",
    tags: ["a", "z"], components: ["data"], domain: "data", demo: true, dormancy: "marked",
  });
});

it("falls back to paragraphs or summary", () => {
  expect(read("First\nSecond")).toMatchObject({
    extractionMethod: "heuristic", problem: "First", proposedSolution: "Second",
  });
  expect(read("Problem - First").proposedSolution).toBe("Export");
  expect(read(null)).toMatchObject({
    extractionMethod: "summary-only", problem: "Export", proposedSolution: "", domain: "sp",
  });
  expect(read("   ").extractionMethod).toBe("summary-only");
});

it("cuts at the last sentence or appends an ellipsis within budget", () => {
  expect(read("Ready? Version 3.14 " + "x".repeat(1000)).problem).toBe("Ready?");
  expect(read("x".repeat(998) + "🚀abc").problem).toBe("x".repeat(998) + "…");
  expect(read(null, { summary: "x".repeat(199) + "🚀" }).title).toBe("x".repeat(199));
  expect(read("First. Second! " + "a".repeat(1000)).problem).toBe("First. Second!");
  expect(read("x".repeat(1001)).problem).toBe("x".repeat(999) + "…");
});

it("prioritizes inward blocking links and excludes self and unrelated keys", () => {
  const result = read("Context: EX-9\nBlocked by: SP-1 AB-2 AB-3 AB-2\nDecision: ZZ-4", {
    issuelinks: [
      { inwardIssue: { key: "AB-3", id: "33" }, type: { inward: "is Blocked By" } },
      { inwardIssue: { key: "SP-1" }, type: { inward: "blocked by" } },
      { outwardIssue: { key: "XX-4" }, type: { inward: "blocked by" } },
      { inwardIssue: { key: "XX-5" }, type: { inward: "relates to" } },
    ],
  });
  expect(result.blockers).toMatchObject([
    { key: "AB-3", discovery: "issue-link", ref: { id: "33" } },
    { key: "AB-2", discovery: "description-section" },
  ]);
});

it("counts only distinct overflow keys", () => {
  const keys = Array.from({ length: 12 }, (_, i) => "API-" + i);
  const result = read("Dependencies: " + keys.join(" ") + " API-11");
  expect(result.blockers).toHaveLength(10);
  expect(result.droppedBlockerCount).toBe(2);
});
