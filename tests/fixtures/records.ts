import type { Idea, RevivalProposal } from "../../src/types/domain";

export const at = "2026-12-20T10:00:00.000Z";
const url = "https://example.org/browse/SP-1";
const ref = { product: "jira", id: "1", key: "SP-1", title: "Export", url } as const;

export const idea: Idea = {
  schemaVersion: 3, id: "idea-1", jiraKey: "SP-1", projectKey: "SP", url,
  title: "Export", problem: "Manual copying", proposedSolution: "CSV export",
  extractionMethod: "section", tags: [], components: [], domain: "Data",
  status: "dormant", dormancy: "natural", shelvedAtSource: "unknown",
  blockers: [{
    key: "SP-2", ref: { ...ref, id: "2", key: "SP-2", url: "https://example.org/browse/SP-2" },
    discovery: "issue-link", statusCategory: "done", nowState: "resolved",
    resolvedBy: { accountId: "123", displayName: "A" }, thenState: "unknown",
    thenProvenance: "unknown", components: [], labels: [],
  }],
  sourceRefs: [ref], demo: true, createdAt: at, updatedAt: at, lastActivityAt: at,
};

export const proposal: RevivalProposal = {
  schemaVersion: 3, id: "proposal-1", ideaId: idea.id, state: "draft",
  title: idea.title, problemThen: idea.problem, whyNow: "Dependency resolved",
  evidenceNow: [], suggestedNextSteps: [], evidenceRefs: [ref],
  score: {
    ideaId: idea.id, value: 0, band: "quiet", confidence: 0, mode: "jira-only",
    components: [], gates: { G1: false, G2: false, G3: false, G4: false, G5: false },
    pass: false, formulaVersion: "2.0", generatedAt: at,
  },
  brief: {
    schemaVersion: 1, problem: { text: idea.problem, sourceUrl: url },
    originalBlockers: [], whatChanged: [], confluenceContext: [],
    proposedNextStep: { text: "Review", editedByUser: false },
    sourceLinks: [ref], notVerified: [], scoreLine: "Quiet",
  },
  briefHash: "abcd1234", createdAt: at, updatedAt: at,
};
