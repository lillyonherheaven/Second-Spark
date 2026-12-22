import { expect, it } from "vitest";
import { buildSignals } from "../src/engine/signals";
import { idea, at } from "./fixtures/records";

const now = Date.parse(at);
const ago = (days: number) => new Date(now - days * 86_400_000).toISOString();
const dated = { ...idea, shelvedAt: ago(10), blockers: [{
  ...idea.blockers[0], thenState: "unresolved" as const, resolvedAt: ago(6),
}] };

function work(createdAt: string, updatedAt: string, id = "3") {
  return {
    ref: { ...idea.sourceRefs[0], key: "SP-" + id, id, createdAt, updatedAt,
      url: "https://example.org/browse/SP-" + id },
    labels: [], components: [],
  };
}

function page(raw: string, updatedAt = ago(1)) {
  return { raw, ref: {
    product: "confluence" as const, title: "Notes", id: raw, updatedAt, url: "https://example.org/wiki/1",
  } };
}

it("emits dated factual evidence for each kind with a source URL", () => {
  const signals = buildSignals(dated, [work(ago(5), ago(4))],
    [page('<ac:parameter ac:name="key">SP-1</ac:parameter>')], now);
  expect(signals).toHaveLength(4);
  expect(signals).toEqual(expect.arrayContaining([
    expect.objectContaining({ kind: "blocker_resolved", observedAt: ago(6), weight: 0.85 }),
    expect.objectContaining({ kind: "related_work_created", observedAt: ago(5), weight: 0.80 }),
    expect.objectContaining({ kind: "related_work_updated", observedAt: ago(4), weight: 0.55 }),
    expect.objectContaining({ kind: "related_page_updated", observedAt: ago(1), weight: 0.70 }),
  ]));
  for (const signal of signals) {
    expect(signal.sourceRef.url).toMatch(/^https:/);
    expect(signal.evidence).toContain(signal.observedAt);
    expect(signal.ideaId).toBe(idea.id);
  }
});

it("uses strict post-shelving times, exact keys and no future events", () => {
  const signals = buildSignals({ ...dated, blockers: [] }, [work(ago(10), ago(-1))], [
    page("SP-10"), page("XSP-1"), page("sp-1"), page("SP-1", ago(11)), page("ZZ-1"),
  ], now);
  expect(signals).toEqual([]);
});

it("uses a 30-day inclusive fallback for Jira work only when shelving is unknown", () => {
  const signals = buildSignals(idea, [work(ago(31), ago(30))], [page("SP-1")], now);
  expect(signals).toMatchObject([{ kind: "related_work_updated", observedAt: ago(30) }]);
});

it("deduplicates events and caps at the twenty strongest", () => {
  const first = work(ago(2), ago(1));
  expect(buildSignals(idea, [first, first], [], now)).toHaveLength(2);
  const many = Array.from({ length: 21 }, (_, i) => work(ago(2), ago(1), String(i + 10)));
  const signals = buildSignals(idea, many, [], now);
  expect(signals).toHaveLength(20);
  expect(signals.every(s => s.kind === "related_work_created")).toBe(true);
});
