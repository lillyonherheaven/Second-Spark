import type { Blocker, Idea } from "../types/domain";
import type { JiraChangelog, JiraChangelogHistory, JiraChangelogItem, JiraIssue } from "../types/jira";

export type History = JiraChangelog | JiraChangelogHistory[] | null | undefined;

export function latestChange(history: History, matches: (item: JiraChangelogItem) => boolean) {
  const rows = Array.isArray(history) ? history : history?.values ?? history?.histories;
  let latest: JiraChangelogHistory | undefined;
  let time = -Infinity;
  for (const row of rows ?? []) {
    const timestamp = Date.parse(row.created ?? "");
    if (timestamp > time && row.items?.some(matches)) {
      time = timestamp;
      latest = row;
    }
  }
  return latest;
}

function hasDormant(value?: string | null) {
  return value?.toLowerCase().split(/[\s,]+/).includes("second-spark-dormant") ?? false;
}

export interface Shelving extends Pick<Idea, "shelvedAt" | "shelvedAtSource"> {
  historyReadable: boolean;
}

export function deriveShelvedAt(issue: JiraIssue, changelog: History = issue.changelog): Shelving {
  const historyReadable = Array.isArray(changelog) ||
    !!(changelog?.values ?? changelog?.histories);
  const resolution = latestChange(changelog, item =>
    (item.fieldId ?? item.field)?.toLowerCase() === "resolution" && item.to != null);
  if (resolution?.created) {
    return { shelvedAt: resolution.created, shelvedAtSource: "changelog", historyReadable };
  }
  const date = issue.fields?.resolutiondate;
  if (date && Number.isFinite(Date.parse(date))) {
    return { shelvedAt: date, shelvedAtSource: "resolutiondate", historyReadable };
  }
  const marked = latestChange(changelog, item =>
    (item.fieldId ?? item.field)?.toLowerCase() === "labels" &&
    !hasDormant(item.fromString ?? item.from) &&
    hasDormant(typeof item.toString === "string" ? item.toString : item.to));
  return marked?.created
    ? { shelvedAt: marked.created, shelvedAtSource: "label-changelog", historyReadable }
    : { shelvedAtSource: "unknown", historyReadable };
}

type Category = Blocker["statusCategory"];
export interface Snapshot {
  capturedAt: string;
  blockers: readonly Pick<Blocker, "key" | "statusCategory">[];
}

export function needsSnapshot(latest: Snapshot | null | undefined, current: Snapshot["blockers"]) {
  if (!latest || latest.blockers.length !== current.length) return true;
  const previous = new Map(latest.blockers.map(b => [b.key, b.statusCategory]));
  return current.some(b => previous.get(b.key) !== b.statusCategory);
}

interface ClassificationInput {
  statusCategory: Category;
  resolvedAt?: string;
  shelvedAt?: string;
  snapshot?: { statusCategory: Category; capturedAt: string };
}

type Classification = Pick<Blocker, "nowState" | "thenState" | "thenProvenance" | "thenAt"> & {
  note?: string;
};

function open(category: Category) {
  return category === "new" || category === "indeterminate";
}

export function classifyBlocker(input: ClassificationInput): Classification {
  const { statusCategory, resolvedAt, shelvedAt, snapshot } = input;
  const nowState = statusCategory === "done" ? "resolved" : open(statusCategory) ? "unresolved" : "unknown";
  if (snapshot && open(snapshot.statusCategory)) {
    return { nowState, thenState: "unresolved", thenProvenance: "observed", thenAt: snapshot.capturedAt };
  }
  const delta = Date.parse(resolvedAt ?? "") - Date.parse(shelvedAt ?? "");
  if (Number.isFinite(delta)) {
    return delta > 0
      ? { nowState, thenState: "unresolved", thenProvenance: "reconstructed", thenAt: shelvedAt }
      : { nowState, thenState: "resolved", thenProvenance: "reconstructed", thenAt: shelvedAt,
          note: "not a reason for shelving" };
  }
  if (nowState === "unresolved") {
    return { nowState, thenState: "unresolved", thenProvenance: "inferred" };
  }
  return { nowState, thenState: "unknown", thenProvenance: "unknown" };
}

// Retain unknowns for confidence, but never include them in the B ratio.
export function blockerCounts(blockers: readonly Classification[], shelving: Shelving) {
  let numerator = 0;
  let denominator = 0;
  let unknown = 0;
  for (const blocker of blockers) {
    if (blocker.nowState === "unknown" || blocker.thenState === "unknown") {
      unknown++;
      continue;
    }
    if (blocker.thenState !== "unresolved") continue;
    denominator++;
    if (blocker.nowState === "resolved" &&
        (blocker.thenProvenance === "observed" || blocker.thenProvenance === "reconstructed")) {
      numerator++;
    }
  }
  const g2Eligible = numerator > 0 && shelving.historyReadable;
  return { numerator, denominator, unknown, g2Eligible };
}
