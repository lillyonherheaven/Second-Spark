import type { Blocker, Idea } from "../types/domain";
import type { JiraIssue } from "../types/jira";
import { classifyBlocker, latestChange, type History, type Snapshot } from "./then-now";

export type BlockerBatch = ReadonlyMap<string, JiraIssue | 403 | 404>;

interface BlockerContext {
  shelvedAt?: string;
  snapshot?: Snapshot;
  histories?: ReadonlyMap<string, History>;
}

export function publicLabels(labels: readonly string[] = []) {
  return labels.map(label => label.toLowerCase()).filter(label => !label.startsWith("second-spark-"));
}

function resolution(issue: JiraIssue, history: History) {
  const status = issue.fields?.status;
  const change = latestChange(history, item =>
    (item.fieldId ?? item.field)?.toLowerCase() === "status");
  const date = issue.fields?.resolutiondate;
  const resolvedAt = date && Number.isFinite(Date.parse(date)) ? date : change?.created;
  // An author belongs to the transition into the current Done status, not a resolution edit.
  const enteredDone = change?.items?.some(item => {
    if ((item.fieldId ?? item.field)?.toLowerCase() !== "status") return false;
    if (status?.id && item.to) return status.id === item.to;
    return typeof item.toString === "string" &&
      item.toString.toLowerCase() === (status?.name ?? "Done").toLowerCase();
  });
  const author = enteredDone ? change?.author : undefined;
  const resolvedBy = author?.accountId && author.displayName
    ? { accountId: author.accountId, displayName: author.displayName } : undefined;
  return { ...(resolvedAt && { resolvedAt }), ...(resolvedBy && { resolvedBy }) };
}

// extract() already applies discovery precedence, self exclusion, deduplication and the cap.
// A missing batch entry is unreadable, even when a cached link once showed Done.
export function buildBlockers(
  extracted: Pick<Idea, "blockers" | "shelvedAt">,
  batch: BlockerBatch,
  context: BlockerContext = {},
): Blocker[] {
  return extracted.blockers.map(({ key, ref, discovery, linkType }): Blocker => {
    const entry = batch.get(key);
    const issue = typeof entry === "object" ? entry : undefined;
    const fields = issue?.fields;
    const category = fields?.status?.statusCategory?.key;
    const statusCategory = category === "done" || category === "new" || category === "indeterminate"
      ? category : "unknown";
    const history = context.histories?.has(key) ? context.histories.get(key) : issue?.changelog;
    const dates = issue && statusCategory === "done" ? resolution(issue, history) : {};
    const previous = context.snapshot?.blockers.find(b => b.key === key);
    const { nowState, thenState, thenProvenance, thenAt } = classifyBlocker({
      statusCategory, ...dates, shelvedAt: context.shelvedAt ?? extracted.shelvedAt,
      snapshot: previous && context.snapshot
        ? { statusCategory: previous.statusCategory, capturedAt: context.snapshot.capturedAt } : undefined,
    });
    return {
      key, discovery, ...(linkType && { linkType }),
      ref: { ...ref, id: issue?.id ?? ref.id, title: fields?.summary?.slice(0, 200) ?? ref.title },
      statusCategory, ...(fields?.status?.name && { statusName: fields.status.name }),
      ...dates, nowState, thenState, thenProvenance, ...(thenAt && { thenAt }),
      components: fields?.components?.flatMap(c => c.name ? [c.name.toLowerCase()] : []) ?? [],
      labels: publicLabels(fields?.labels),
    };
  });
}
