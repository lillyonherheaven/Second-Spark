import { buildBlockers, publicLabels } from "../engine/blockers";
import { extract } from "../engine/extract";
import { deriveShelvedAt, type History, type Snapshot } from "../engine/then-now";
import type { ConfluenceClient, TransientPage } from "../integrations/confluence.client";
import type { JiraClient } from "../integrations/jira.client";
import type { Result } from "../integrations/response-guards";
import { LIMITS, type Blocker, type Idea, type RelatedWork } from "../types/domain";
import type { JiraIssue } from "../types/jira";
import type { AnalysisError, AnalysisReport } from "../types/resolver-contracts";
import { AppError } from "../types/errors";

export type AnalysisStore = Pick<typeof import("../storage/repository"), "getProjectSettings" |
  "getGlobalSettings" | "getScanLast" | "saveScanLast" | "getIdea" | "saveIdea" | "getDecision" |
  "latestSnapshot" | "appendSnapshot">;
export type Clients = {
  jira: Pick<JiraClient, "searchIssues" | "getChangelog">;
  confluence: Pick<ConfluenceClient, "listSpaces" | "listSpacePages">;
};

export interface Prepared {
  idea: Idea;
  previous?: Idea;
  snapshot?: Snapshot;
  snapshotReadable: boolean;
  historyReadable: boolean;
}

export const dayMs = 86_400_000;
const banner = "History could not be read. Original state is unverified.";

// Bound even injected clients and storage work. Preserve input order when requests finish out of order.
export async function pool<T, U>(inputs: T[], work: (input: T) => Promise<U>): Promise<U[]> {
  const results: U[] = [];
  let cursor = 0;
  async function worker() {
    while (cursor < inputs.length) {
      const index = cursor++;
      results[index] = await work(inputs[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(inputs.length, 3) }, worker));
  return results;
}

export function storageError(error: unknown, key: string): AnalysisError {
  return { source: "storage", key, code: error instanceof AppError ? error.code : "STORAGE_FAILED",
    message: error instanceof AppError ? error.message : "Storage operation failed." };
}

export async function readSource<T>(report: AnalysisReport, source: "jira" | "confluence",
  key: string, load: () => Promise<Result<T>>, history = false): Promise<T | undefined> {
  let response: Result<T>;
  try {
    response = await load();
  } catch {
    response = { ok: false, code: "NETWORK", message: "Source request failed." };
  }
  if (response.ok && !response.truncated) return response.data;
  report.errors.push(response.ok
    ? { source, key, code: "TRUNCATED", message: "The source exceeded the three-page limit." }
    : { source, key, code: response.code, message: response.message, retryAfterSeconds: response.retryAfterSeconds });
  if (history) {
    report.historyReadable = false;
    report.historyBanner = banner;
    return undefined;
  }
  return response.ok ? response.data : undefined;
}

export async function prepare(issue: JiraIssue, jira: Clients["jira"], store: AnalysisStore,
  report: AnalysisReport, at: string): Promise<Prepared | undefined> {
  const { droppedBlockerCount, ...fields } = extract(issue);
  if (droppedBlockerCount) report.errors.push({
    source: "analysis", key: fields.jiraKey, code: "BLOCKER_LIMIT",
    message: droppedBlockerCount + " blockers exceeded the per-idea limit.",
  });
  const history = await readSource(report, "jira", fields.jiraKey, () => jira.getChangelog(fields.jiraKey), true);
  const shelving = deriveShelvedAt(issue, history ?? null);
  let previous, snapshot;
  try {
    previous = await store.getIdea(fields.id);
  } catch (error) {
    report.errors.push(storageError(error, fields.id));
    return;
  }
  let snapshotReadable = true;
  if (fields.blockers.length) {
    try {
      snapshot = await store.latestSnapshot(fields.id);
    } catch (error) {
      report.errors.push(storageError(error, fields.id));
      snapshotReadable = false;
    }
  }
  const idea: Idea = {
    ...fields, createdAt: previous?.createdAt ?? fields.createdAt ?? at, updatedAt: at,
    lastActivityAt: fields.lastActivityAt ?? fields.createdAt ?? at,
    shelvedAt: shelving.shelvedAt, shelvedAtSource: shelving.shelvedAtSource,
    status: previous?.status ?? fields.status,
  };
  return { idea, previous, snapshot, snapshotReadable, historyReadable: shelving.historyReadable };
}

export async function enrich(prepared: Prepared[], jira: Clients["jira"], report: AnalysisReport) {
  const keys = [...new Set(prepared.flatMap(p => p.idea.blockers.map(b => b.key)))];
  const batch = new Map<string, JiraIssue>();
  for (let start = 0; start < keys.length; start += 50) {
    const group = keys.slice(start, start + 50);
    const rows = await readSource(report, "jira", "blockers", () => jira.searchIssues({ kind: "blockers", keys: group }));
    if (!rows) return false;
    for (const row of rows) if (row.key) batch.set(row.key, row);
    for (const key of group) {
      if (!batch.get(key)?.fields?.status?.statusCategory?.key) {
        report.errors.push({ source: "jira", key, code: "UNAVAILABLE", message: "Blocker status unavailable." });
      }
    }
  }

  const cached = new Map<string, Blocker>();
  for (const { previous } of prepared) {
    for (const b of previous?.blockers ?? []) {
      const entry = batch.get(b.key);
      if (!entry || !b.resolvedBy || entry.fields?.status?.statusCategory?.key !== "done") continue;
      const date = entry.fields.resolutiondate;
      if (date && Date.parse(date) !== Date.parse(b.resolvedAt ?? "")) continue;
      cached.set(b.key, b);
      if (!date && b.resolvedAt) {
        batch.set(b.key, { ...entry, fields: { ...entry.fields, resolutiondate: b.resolvedAt } });
      }
    }
  }

  // Prefer prior high scores, then the largest share of blockers currently Done.
  const done = (key: string) => batch.get(key)?.fields?.status?.statusCategory?.key === "done";
  const fraction = ({ idea }: Prepared) => idea.blockers.filter(b => done(b.key)).length / (idea.blockers.length || 1);
  const ranked = [...prepared].sort((a, b) =>
    (b.previous?.evaluation?.score.value ?? 0) - (a.previous?.evaluation?.score.value ?? 0) ||
    fraction(b) - fraction(a));
  const requests = [...new Set(ranked.flatMap(p => p.idea.blockers.map(b => b.key)))]
    .filter(key => done(key) && !cached.has(key));
  const histories = new Map<string, History>();
  await pool(requests.slice(0, 20), async key => {
    const history = await readSource(report, "jira", key, () => jira.getChangelog(key), true);
    histories.set(key, history ?? null);
  });
  if (requests.length > 20) report.errors.push({ source: "analysis", code: "HISTORY_LIMIT",
    message: (requests.length - 20) + " blocker histories deferred by the run limit." });

  for (const item of prepared) {
    const { idea, snapshot, previous } = item;
    idea.blockers = buildBlockers(idea, batch, { snapshot, histories }).map(b => {
      if (histories.get(b.key) === null) item.historyReadable = false;
      const old = previous?.blockers.find(other => other.key === b.key);
      // A later Done snapshot must not erase an earlier observation of the same parking event.
      if (old?.thenProvenance === "observed" && previous?.shelvedAt === idea.shelvedAt) {
        b.thenState = old.thenState;
        b.thenProvenance = old.thenProvenance;
        b.thenAt = old.thenAt;
      }
      const by = cached.get(b.key)?.resolvedBy;
      return by ? { ...b, resolvedBy: by } : b;
    });
  }
  return true;
}

export async function readPages(spaceKey: string | undefined, spaceId: string | undefined,
  confluence: Clients["confluence"], report: AnalysisReport, prepared: Prepared[], nowMs: number) {
  if (!spaceKey && !spaceId) return [];
  report.integrations.confluence = "unavailable";
  if (!spaceId && spaceKey) {
    const spaces = await readSource(report, "confluence", spaceKey, () => confluence.listSpaces(spaceKey));
    if (!spaces) return [];
    spaceId = spaces.find(s => s.key?.toLowerCase() === spaceKey.toLowerCase())?.id;
    if (!spaceId) {
      report.errors.push({ source: "confluence", key: spaceKey, code: "UNAVAILABLE", message: "Space unavailable." });
      return [];
    }
  }
  if (!spaceId) return [];
  const id = spaceId;
  const pages = await readSource(report, "confluence", id, () => confluence.listSpacePages(id));
  if (!pages) return [];
  report.integrations.confluence = "ok";
  const earliest = Math.min(...prepared.map(p => Date.parse(p.idea.shelvedAt ?? "")).filter(Number.isFinite));
  // The client extracted exact keys from raw storage, including macro values. Drop the body here.
  return pages.slice(0, 150).filter(({ ref }) => {
    const time = Date.parse(ref.updatedAt ?? "");
    return time > earliest && time <= nowMs;
  }).map(({ ref, keys }) => ({ ref, keys }));
}

export function matchingPages(idea: Idea, pages: Pick<TransientPage, "ref" | "keys">[]) {
  const allowed = new Set([idea.jiraKey, ...idea.blockers.filter(b => b.nowState === "resolved").map(b => b.key)]);
  const seen = new Set<string>();
  return pages.flatMap(({ ref, keys }) => {
    const matched = keys.filter(key => allowed.has(key));
    if (!matched.length || seen.has(ref.id) || !(Date.parse(ref.updatedAt ?? "") > Date.parse(idea.shelvedAt ?? ""))) return [];
    seen.add(ref.id);
    const { product, id, title, url, updatedAt } = ref;
    return [{ ref: { product, id, title, url, updatedAt, keys: matched }, raw: matched.join(" ") }];
  });
}

export function summarizeWork(current: JiraIssue[]): RelatedWork[] {
  return current.map(issue => {
    const fields = issue.fields;
    const labels = publicLabels(fields?.labels);
    const components = fields?.components?.flatMap(c => c.name ? [c.name.toLowerCase()] : []) ?? [];
    const ref = extract({ ...issue, fields: { summary: fields?.summary } }).sourceRefs[0];
    return { ref: { ...ref, createdAt: fields?.created, updatedAt: fields?.updated }, components, labels };
  });
}

// Structured overlap is independent of lexical suggestions. Never score shared words alone.
export function relatedWork(idea: Idea, current: RelatedWork[]): RelatedWork[] {
  const blocked = new Set(idea.blockers.map(b => b.key));
  return current.filter(({ ref, components, labels }) => ref.key && !blocked.has(ref.key) &&
    (components.some(c => idea.components.includes(c)) || labels.some(t => idea.tags.includes(t))))
    .slice(0, LIMITS.currentRelated);
}
