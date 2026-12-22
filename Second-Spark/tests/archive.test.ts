import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { handler } from "../src/index";
import type { Idea, IdeaDecision } from "../src/types/domain";
import type { IdeasTab } from "../src/types/resolver-contracts";
import { evaluated, NOW } from "./fixtures/demo-field-diagnostics";

const search = vi.hoisted(() => vi.fn());
vi.mock("../src/integrations/jira.client", () => ({
  createClients: () => ({ jira: { searchIssues: search, getIssue: async () => ({ ok: true, data: {} }) } }),
}));
vi.mock("../src/storage/repository", () => ({
  getScanLast: async () => at,
  listIdeasByProject: async () => ({ items: [idea, ...extra], errors: [] }),
  getIdea: async () => idea,
  getDecision: async () => decision,
  saveDecision: async (value: IdeaDecision) => { decision = value; },
  getProposalByIdea: async () => undefined,
}));

const at = new Date(NOW).toISOString();
let idea: Idea;
let extra: Idea[];
let decision: IdeaDecision | undefined;
function list(tab: IdeasTab) {
  return handler({ call: { functionKey: "getIdeas", payload: { projectKey: "DEMO", tab } }, context: {} });
}
beforeEach(() => {
  vi.useFakeTimers().setSystemTime(NOW);
  idea = structuredClone(evaluated());
  decision = undefined;
  extra = [];
  search.mockResolvedValue({ ok: true, data: [{ key: idea.jiraKey }] });
});
afterEach(() => { vi.useRealTimers(); });

function detail() {
  return handler({ call: { functionKey: "getIdeaDetail", payload: { ideaId: idea.id } }, context: {} });
}

it("delivers a linked comparison, a next step and the exact five display contributions", async () => {
  idea.historyReadable = true;
  expect(await detail()).toMatchObject({
    visibility: "visible", suggestedNextStep: expect.stringContaining("DEMO-2"),
    diff: { historyReadable: true, rows: expect.arrayContaining([expect.objectContaining({
      key: "DEMO-2", provenance: "reconstructed", sources: [{ label: "DEMO-2", product: "jira",
        url: idea.blockers[0].ref.url }],
    })]) },
    breakdown: { totalUnrounded: 89.75, value: 90, rows: [40, 13, 14.25, 7.5, 15].map(points => ({ points })) },
  });
});

it("keeps unreadable history explicit and does not suggest an unscored revival", async () => {
  idea.historyReadable = false;
  delete idea.evaluation;
  const response = await detail();
  expect(response).toMatchObject({ diff: { historyReadable: false }, evidence: [] });
  expect(response).not.toHaveProperty("suggestedNextStep", expect.any(String));
  expect(response).toHaveProperty("breakdown", null);
});

it("returns card metadata without exposing the full stored record", async () => {
  const response = await list("worth");
  expect(response).toMatchObject({ totalCount: 1, lastScanAt: at, ideas: [{
    stamp: "WORTH REOPENING", demo: true, score: { value: 90 },
    diffSummary: "2 of 2 blockers that were open when parked are now Done.",
    freshness: { unblocked: "Unblocked 1 day ago", checked: "Checked today" },
  }] });
  expect(response).not.toHaveProperty("ideas.0.evaluation");
});

it("returns snoozes only in All dormant, until expiry", async () => {
  const snoozedUntil = new Date(NOW + 1000).toISOString();
  decision = { schemaVersion: 1, ideaId: idea.id, history: [], updatedAt: at, visibility: "snoozed", snoozedUntil };
  for (const tab of ["worth", "human", "dismissed"] as const) {
    expect(await list(tab)).toMatchObject({ ideas: [], totalCount: 1, snoozedCount: 1 });
  }
  expect(await list("all")).toMatchObject({ ideas: [{ visibility: "snoozed", snoozedUntil }] });
  vi.setSystemTime(NOW + 1000);
  expect(await list("worth")).toMatchObject({ ideas: [{ visibility: "visible" }], snoozedCount: 0 });
});

it("shows the dismissal reason and date, keeps the note private and restores the card", async () => {
  decision = { schemaVersion: 1, ideaId: idea.id, history: [], updatedAt: at, visibility: "dismissed",
    dismissed: { at, reason: "duplicate", note: "not in feed" } };
  expect(await list("all")).toMatchObject({ ideas: [] });
  const result = await list("dismissed");
  expect(result).toMatchObject({ ideas: [{ dismissedAt: at, dismissReason: "duplicate" }] });
  expect(JSON.stringify(result)).not.toContain("not in feed");
  await handler({ call: { functionKey: "restoreIdea", payload: { ideaId: idea.id } }, context: {} },
    { principal: { accountId: "actor" } });
  expect(await list("dismissed")).toMatchObject({ ideas: [] });
  expect(await list("all")).toMatchObject({ ideas: [{ visibility: "visible" }] });
});

it("prevents hidden scores and reports Jira read failures with retry timing", async () => {
  idea.blockers = [];
  idea.evaluation!.score.pass = false;
  const human = await list("human");
  expect(human).toMatchObject({ ideas: [{ stamp: "NEEDS A HUMAN REVIEW" }] });
  expect(human).not.toHaveProperty("ideas.0.score");
  search.mockResolvedValueOnce({ ok: false, code: "RATE_LIMITED", message: "Limit reached", retryAfterSeconds: 21 });
  expect(await list("all")).toMatchObject({ ideas: [], errors: [{ source: "jira", code: "RATE_LIMITED", retryAfterSeconds: 21 }] });
});

it("restores Worth after expiry and restore without analyzing legacy suppressed scores again", async () => {
  const score = idea.evaluation!.score;
  score.pass = score.gates.G4 = false;
  decision = { schemaVersion: 1, ideaId: idea.id, history: [], updatedAt: at,
    visibility: "snoozed", snoozedUntil: new Date(NOW + 1000).toISOString() };
  expect(await list("worth")).toMatchObject({ ideas: [] });
  vi.setSystemTime(NOW + 1000);
  expect(await list("worth")).toMatchObject({ ideas: [{ score: { pass: true } }] });
  decision = { ...decision, visibility: "dismissed", reason: "duplicate" };
  expect(await list("worth")).toMatchObject({ ideas: [] });
  await handler({ call: { functionKey: "restoreIdea", payload: { ideaId: idea.id } }, context: {} },
    { principal: { accountId: "actor" } });
  expect(await detail()).toMatchObject({ breakdown: { pass: true } });
  expect(await list("worth")).toMatchObject({ ideas: [{ score: { pass: true } }] });
  expect(score.gates.G4).toBe(false);
  idea.rejected = true;
  expect(await list("worth")).toMatchObject({ ideas: [] });
});

it("sorts Worth by descending score then key and filters All to dormant records", async () => {
  extra = [3, 2].map(n => {
    const copy = structuredClone(idea);
    copy.id = `idea-${n}`;
    copy.jiraKey = "DEMO-" + n;
    copy.evaluation!.score.value = 95;
    return copy;
  });
  search.mockResolvedValue({ ok: true, data: [idea, ...extra].map(i => ({ key: i.jiraKey })) });
  expect(await list("worth")).toMatchObject({ ideas: [
    { jiraKey: "DEMO-2" }, { jiraKey: "DEMO-3" }, { jiraKey: "DEMO-1" },
  ] });
  extra[0].status = "archived";
  extra[1].status = "revived";
  expect(await list("all")).toMatchObject({ ideas: [{ jiraKey: "DEMO-1" }] });
});
