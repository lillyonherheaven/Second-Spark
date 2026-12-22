import { expect, it } from "vitest";
import { momentum } from "../src/engine/momentum";
import { buildSignals } from "../src/engine/signals";
import { sparkScore } from "../src/engine/spark-score";
import { deriveShelvedAt, classifyBlocker } from "../src/engine/then-now";
import { validateIdeaWrite } from "../src/storage/schemas";
import { cases, demo, evaluated, NOW } from "./fixtures/demo-field-diagnostics";

const expected = [
  ["A", [1, 0.867, 0.95, 0.5, 1], 90, "strong", 0.94, []],
  ["B", [1, 0.867, 0.95, 0, 1], 82, "strong", 0.84, []],
  ["C", [0.5, 0.867, 0.95, 0.5, 0.5], 62, "promising", 0.94, []],
  ["D", [0, 0.133, 0.765, 0, 0.5], 21, "quiet", 0.88, ["G2", "G5"]],
  ["E", [0, 0.867, 0.95, 0.5, 1], 50, "quiet", 0.20, ["G1", "G2", "G5"]],
] as const;

for (const [name, terms, value, band, confidence, failures] of expected) {
  it(name + " | " + terms.join("/") + " | " + value + " " + band + " | confidence " + confidence, () => {
    const data = cases[name];
    const score = sparkScore(data);
    expect(score.components.map(c => c.name)).toEqual(["B", "O", "M", "X", "R"]);
    expect(score.components.map(c => Number(c.value.toFixed(3)))).toEqual(terms);
    expect(score).toMatchObject({
      value, band, confidence, pass: failures.length === 0, mode: name === "B" ? "jira-only" : "full",
      formulaVersion: "2.0", generatedAt: "2026-12-20T12:00:00.000Z",
    });
    expect(Object.keys(score.gates)).toEqual(["G1", "G2", "G3", "G4", "G5"]);
    expect(Object.entries(score.gates).filter(([, ok]) => !ok).map(([key]) => key)).toEqual(failures);
    expect(validateIdeaWrite(evaluated(data))).toBe(true);
  });
}

it("F | identical inputs produce byte-identical score JSON without mutating the fixture", () => {
  const before = JSON.stringify(demo);
  const first = JSON.stringify(sparkScore(demo));
  expect(JSON.stringify(sparkScore(demo))).toBe(first);
  expect(JSON.stringify(demo)).toBe(before);
});

it("uses the four sourced facts and caps raw A momentum of 0.998", () => {
  expect(demo.idea).toMatchObject({
    dormancy: "marked", resolutionName: "Won't Do", extractionMethod: "section", ownerAccountId: "demo-owner",
  });
  expect(demo.signals.map(s => s.kind).sort()).toEqual([
    "blocker_resolved", "blocker_resolved", "related_page_updated", "related_work_created",
  ]);
  expect(demo.signals.every(s => s.sourceRef.url.startsWith("https://"))).toBe(true);
  const raw = 1 - demo.signals.reduce((p, s) =>
    p * (1 - s.weight * 2 ** (-(NOW - Date.parse(s.observedAt)) / (45 * 86400000))), 1);
  expect(raw.toFixed(3)).toBe("0.998");
  expect(momentum(demo.signals, NOW)).toBe(0.95);
  expect(cases.C.signals.some(s => s.sourceRef.key === "DEMO-3")).toBe(false);
  expect(cases.E.signals.filter(s => s.kind === "blocker_resolved").map(s => s.observedAt).sort())
    .toEqual(cases.E.idea.blockers.map(b => b.resolvedAt).sort());
});

it("requires exact structured matches and rejects misleading tag-only overlap", () => {
  const exact = sparkScore({ ...demo, currentRelated: [] });
  expect(exact.components[1].value).toBe(1);
  const misleading = sparkScore({ ...cases.D, currentRelated: [
    { ...demo.currentRelated[0], components: ["maps-api"], labels: ["offline"] },
  ] });
  expect(misleading.components[1].value).toBe(0.4);
  expect(misleading.gates.G2).toBe(false);
  expect(misleading.pass).toBe(false);
});

it("blocks an otherwise high score if there are no current signals", () => {
  const score = sparkScore({ ...demo, signals: [] });
  expect(score.value).toBeGreaterThanOrEqual(75);
  expect(score.gates.G3).toBe(false);
  expect(score.pass).toBe(false);
});

it("takes only the strongest five from more than five events", () => {
  const events = [0.01, 0.12, 0.18, 0.14, 0.02, 0.1, 0.16].map(weight => ({
    observedAt: new Date(NOW).toISOString(), weight,
  }));
  expect(momentum(events, NOW)).toBeCloseTo(1 - 0.88 * 0.82 * 0.86 * 0.90 * 0.84, 12);
});

it("counts 0, 1 or 2 distinct matching pages and excludes Confluence in Jira-only mode", () => {
  const page = evaluated().evaluation.confluence.pages[0];
  const x = (pages: typeof page[], available = true) =>
    sparkScore({ ...demo, confluenceKeyPages: pages, confluenceAvailable: available }).components[3].value;
  expect(x([{ ...page, excerpt: "DEMO-20 DEMO-4" }])).toBe(0);
  expect(x([page, page])).toBe(0.5);
  expect(x([page, { ...page, id: "101", excerpt: "DEMO-1" }])).toBe(1);
  expect(x([page], false)).toBe(0);
  expect(cases.B.signals.some(s => s.sourceRef.product === "confluence")).toBe(false);
});

it("cannot pass G2 with unreadable history, no fallback date and no observed blocker", () => {
  const shelving = deriveShelvedAt({}, null);
  expect(shelving.historyReadable).toBe(false);
  const blockers = demo.idea.blockers.map(b => ({
    ...b, ...classifyBlocker({ statusCategory: b.statusCategory, resolvedAt: b.resolvedAt }),
  }));
  const idea = { ...demo.idea, shelvedAt: shelving.shelvedAt, shelvedAtSource: shelving.shelvedAtSource, blockers };
  const signals = buildSignals(idea, demo.currentRelated, [], NOW);
  expect(sparkScore({ ...demo, idea, signals })).toMatchObject({ pass: false, gates: { G2: false } });
});
