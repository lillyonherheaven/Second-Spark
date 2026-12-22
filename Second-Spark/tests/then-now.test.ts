import { expect, it } from "vitest";
import { buildBlockers, type BlockerBatch } from "../src/engine/blockers";
import { extract } from "../src/engine/extract";
import { blockerCounts, classifyBlocker, deriveShelvedAt, needsSnapshot } from "../src/engine/then-now";
import type { JiraIssue } from "../src/types/jira";

const before = "2026-01-01T00:00:00Z";
const shelf = "2026-01-02T00:00:00Z";
const after = "2026-01-03T00:00:00Z";
const dated = { fields: { resolutiondate: shelf } };
const snapshot = { statusCategory: "new", capturedAt: before } as const;

it("handles omitted Jira display fields without calling inherited Object methods", () => {
  const item = { field: "labels", to: "second-spark-dormant", toString: null };
  Reflect.deleteProperty(item, "toString");
  expect(deriveShelvedAt({}, [{ created: shelf, items: [item] }])).toMatchObject({
    shelvedAt: shelf, shelvedAtSource: "label-changelog",
  });
});

it("prioritizes latest non-null resolution over field and exact dormant additions", () => {
  const labels = [
    { created: after, items: [{ field: "labels", fromString: "second-spark-dormant",
      toString: "second-spark-dormant x" }] },
    { created: before, items: [{ field: "labels", toString: "x second-spark-dormant" }] },
    { created: shelf, items: [{ field: "labels", toString: "second-spark-dormant-copy" }] },
  ];
  const history = [
    { created: after, items: [{ field: "resolution", to: null, toString: null }] },
    { created: shelf, items: [{ field: "resolution", to: "1", toString: "Deferred" }] },
    { created: before, items: [{ field: "resolution", to: "2", toString: "Duplicate" }] },
    ...labels,
  ];
  expect(deriveShelvedAt({ fields: { resolutiondate: after } }, { values: history }))
    .toEqual({ shelvedAt: shelf, shelvedAtSource: "changelog", historyReadable: true });
  expect(deriveShelvedAt(dated, labels)).toMatchObject({ shelvedAt: shelf, shelvedAtSource: "resolutiondate" });
  expect(deriveShelvedAt({}, { histories: labels })).toMatchObject({
    shelvedAt: before, shelvedAtSource: "label-changelog",
  });
  expect(deriveShelvedAt({}, [])).toEqual({ shelvedAtSource: "unknown", historyReadable: true });
});

it("applies all five rows in order, excludes prior resolutions and unknowns", () => {
  const done = { statusCategory: "done", shelvedAt: shelf } as const;
  const observed = classifyBlocker({ ...done, snapshot, resolvedAt: before });
  const reconstructed = classifyBlocker({ ...done, resolvedAt: after });
  const earlier = classifyBlocker({ ...done, resolvedAt: before });
  const equal = classifyBlocker({ ...done, resolvedAt: "2026-01-02T02:00:00+02:00" });
  const inferred = classifyBlocker({ statusCategory: "indeterminate" });
  const unknown = classifyBlocker(done);
  const hidden = classifyBlocker({ statusCategory: "unknown", snapshot });
  expect(observed).toMatchObject({ thenState: "unresolved", thenProvenance: "observed", thenAt: before });
  expect(reconstructed).toMatchObject({ thenState: "unresolved", thenProvenance: "reconstructed" });
  for (const prior of [earlier, equal]) {
    expect(prior).toMatchObject({ thenState: "resolved", thenProvenance: "reconstructed",
      note: "not a reason for shelving" });
  }
  expect(inferred).toMatchObject({ thenState: "unresolved", thenProvenance: "inferred", nowState: "unresolved" });
  expect(unknown).toMatchObject({ thenState: "unknown", thenProvenance: "unknown", nowState: "resolved" });
  expect(hidden.nowState).toBe("unknown");
  expect(blockerCounts([observed, reconstructed, earlier, equal, inferred, unknown, hidden],
    deriveShelvedAt(dated, null))).toEqual({ numerator: 2, denominator: 3, unknown: 2, g2Eligible: false });
});

it("does not let unreadable history without a date pass G2", () => {
  expect(deriveShelvedAt(dated, null)).toEqual({
    shelvedAt: shelf, shelvedAtSource: "resolutiondate", historyReadable: false,
  });
  const missing = deriveShelvedAt({}, null);
  expect(missing).toEqual({ shelvedAtSource: "unknown", historyReadable: false });
  const done = classifyBlocker({ statusCategory: "done", resolvedAt: after });
  const open = classifyBlocker({ statusCategory: "new" });
  expect(done.thenProvenance).toBe("unknown");
  expect(open.thenProvenance).toBe("inferred");
  expect(blockerCounts([done, open], missing).g2Eligible).toBe(false);
});

it("enriches both discovery paths with the latest transition and strips reserved labels", () => {
  const extracted = extract({ key: "SP-1", fields: {
    description: "Dependencies: SP-2 SP-3 SP-4 SP-5",
    issuelinks: [{ type: { inward: "is blocked by" }, inwardIssue: { key: "SP-2" } }],
  } });
  const author = { accountId: "123", displayName: "Ali" };
  const done: JiraIssue = {
    fields: { status: { name: "Done", statusCategory: { key: "done" } },
      labels: ["SECOND-SPARK-demo", "Payments"], components: [{ name: "Data" }] },
    changelog: { histories: [
      { created: after, author, items: [{ field: "status", toString: "Done" }] },
      { created: before, items: [{ field: "status", toString: "Open" }] },
    ] },
  };
  const batch: BlockerBatch = new Map<string, JiraIssue | 403 | 404>([
    ["SP-2", done], ["SP-3", { fields: { ...done.fields, resolutiondate: before } }],
    ["SP-4", 403], ["SP-5", 404],
  ]);
  const [link, section, forbidden, missing] = buildBlockers(extracted, batch, { shelvedAt: shelf });
  expect(link).toMatchObject({ discovery: "issue-link", resolvedAt: after, resolvedBy: author,
    labels: ["payments"], components: ["data"], thenProvenance: "reconstructed" });
  expect(section).toMatchObject({ discovery: "description-section", resolvedAt: before, thenState: "resolved" });
  expect(section).not.toHaveProperty("resolvedBy");
  for (const inaccessible of [forbidden, missing]) {
    expect(inaccessible).toMatchObject({ nowState: "unknown", statusCategory: "unknown" });
  }
  expect(extracted.blockers[0].nowState).toBe("unknown");
});

it("requests snapshots only for initial capture, changed categories or changed membership", () => {
  const blockers = [{ key: "A", statusCategory: "new" }, { key: "B", statusCategory: "done" }] as const;
  const latest = { capturedAt: shelf, blockers };
  expect(needsSnapshot(null, blockers)).toBe(true);
  expect(needsSnapshot(latest, [...blockers].reverse())).toBe(false);
  expect(needsSnapshot(latest, [blockers[0], { key: "B", statusCategory: "unknown" }])).toBe(true);
  expect(needsSnapshot(latest, [blockers[0]])).toBe(true);
});

it("keeps undated Done blockers unknown unless an open snapshot was supplied", () => {
  const extracted = extract({ key: "SP-1", fields: { description: "Blockers: SP-2" } });
  const done = { fields: { status: { statusCategory: { key: "done" } } } };
  const batch = new Map([["SP-2", done]]);
  const [undated] = buildBlockers(extracted, batch, { shelvedAt: shelf });
  expect(undated).toMatchObject({ nowState: "resolved", thenProvenance: "unknown", thenState: "unknown" });
  expect(undated).not.toHaveProperty("resolvedAt");
  expect(undated).not.toHaveProperty("resolvedBy");
  const [observed] = buildBlockers(extracted, batch, {
    snapshot: { capturedAt: before, blockers: [{ key: "SP-2", statusCategory: "indeterminate" }] },
  });
  expect(observed).toMatchObject({ thenAt: before, thenProvenance: "observed", thenState: "unresolved" });
  expect(blockerCounts([observed], deriveShelvedAt({}, null)).g2Eligible).toBe(false);
});

it("does not credit an author without an identifiable Done transition", () => {
  const original = extract({ key: "SP-1", fields: { description: "Blocked by: SP-2" } });
  const author = { accountId: "actor", displayName: "Ali" };
  const issue: JiraIssue = {
    fields: { status: { id: "3", name: "Closed", statusCategory: { key: "done" } } },
    changelog: { values: [{ created: after, author, items: [{ field: "status", toString: undefined }] }] },
  };
  const read = () => buildBlockers(original, new Map([["SP-2", issue]]))[0];
  expect(read().resolvedBy).toBeUndefined();
  issue.changelog!.values![0].items = [{ field: "status", to: "2", toString: undefined }];
  expect(read().resolvedBy).toBeUndefined();
  issue.changelog!.values![0].items = [{ field: "status", to: "3", toString: undefined }];
  expect(read().resolvedBy).toEqual(author);
});
