import { generateCandidates } from "../engine/candidates";
import { buildSignals } from "../engine/signals";
import { sparkScore } from "../engine/spark-score";
import { needsSnapshot } from "../engine/then-now";
import { DEFAULT_DORMANT_DAYS } from "../engine/settings";
import { isSuppressed, withCurrentDecision } from "../engine/visibility";
import { createClients } from "../integrations/jira.client";
import { PROJECT_PATTERN } from "../storage/keys";
import * as repository from "../storage/repository";
import type { Idea } from "../types/domain";
import type { JiraIssue } from "../types/jira";
import type { AnalysisReport, RunAnalysisRequest, RunAnalysisResponse } from "../types/resolver-contracts";
import {
  dayMs, enrich, matchingPages, pool, prepare, readPages, readSource, relatedWork, storageError, summarizeWork,
  type AnalysisStore, type Clients, type Prepared,
} from "./analysis.steps";

interface Run extends RunAnalysisRequest { nowMs: number; installation?: string }
type Dependencies = Clients & { store: AnalysisStore };
const active = new Set<string>();

function failed(report: AnalysisReport, code: string, message: string, retryAfterSeconds?: number): RunAnalysisResponse {
  return { ...report, ok: false, code, message, ...(retryAfterSeconds !== undefined && { retryAfterSeconds }) };
}

function missingJira(report: AnalysisReport) {
  report.integrations.jira = "unavailable";
  const error = report.errors.at(-1);
  return failed(report, error?.code ?? "UPSTREAM", error?.message ?? "Jira unavailable.", error?.retryAfterSeconds);
}

function selectIssues(rows: JiraIssue[], report: AnalysisReport, projectKey: string) {
  const unique = new Map<string, JiraIssue>();
  for (const row of rows.slice(0, 150)) {
    if (!row.key?.startsWith(projectKey + "-") || !row.id || !row.fields?.summary ||
        (row.fields.project?.key && row.fields.project.key !== projectKey) ||
        !Number.isFinite(Date.parse(row.fields.updated ?? ""))) {
      report.errors.push({ source: "jira", key: row.key, code: "GUARD_FAILED",
        message: "Issue is outside the project or lacks required analysis fields." });
      continue;
    }
    unique.set(row.key, row);
  }
  return [...unique.values()];
}

async function analyze(run: Run, deps: Dependencies, report: AnalysisReport): Promise<RunAnalysisResponse> {
  const { projectKey, nowMs } = run;
  const { store, jira, confluence } = deps;
  const at = new Date(nowMs).toISOString();
  const settings = await store.getProjectSettings(projectKey) ?? await store.getGlobalSettings();
  const dormantDays = settings?.dormantDays ?? DEFAULT_DORMANT_DAYS;
  const includeMarkedIdeas = settings?.includeMarkedIdeas ?? true;
  if (settings?.confluenceSpaceKey || settings?.confluenceSpaceId) report.integrations.confluence = "unavailable";
  const dormantRows = await readSource(report, "jira", "dormant", () =>
    jira.searchIssues({ kind: "dormant", projectKey, dormantDays, includeMarkedIdeas }));
  if (!dormantRows) return missingJira(report);
  const dormant = selectIssues(dormantRows, report, projectKey).filter(({ fields }) => {
    const marked = fields?.labels?.some(l => l.toLowerCase() === "second-spark-dormant");
    return !!(marked && includeMarkedIdeas) || (fields?.status?.statusCategory?.key === "done" &&
      Date.parse(fields.updated ?? "") <= nowMs - Math.max(90, dormantDays) * dayMs);
  });
  const currentRows = await readSource(report, "jira", "current", () => jira.searchIssues({ kind: "current", projectKey }));
  if (!currentRows) return missingJira(report);
  const dormantKeys = new Set(dormant.map(issue => issue.key));
  const current = selectIssues(currentRows, report, projectKey).filter(issue =>
    !dormantKeys.has(issue.key) && !issue.fields?.labels?.some(l => l.toLowerCase() === "second-spark-dormant") &&
    Date.parse(issue.fields?.updated ?? "") >= nowMs - 30 * dayMs);
  report.integrations.jira = "ok";

  if (dormant.length > 25) report.errors.push({ source: "analysis", code: "IDEA_LIMIT",
    message: "Only the first 25 dormant ideas were analyzed." });
  const loaded = await pool(dormant.slice(0, 25), issue => prepare(issue, jira, store, report, at));
  const prepared = loaded.filter((item): item is Prepared => item !== undefined);
  if (!await enrich(prepared, jira, report)) return missingJira(report);

  const pages = await readPages(settings?.confluenceSpaceKey, settings?.confluenceSpaceId,
    confluence, report, prepared, nowMs);
  const available = report.integrations.confluence === "ok";
  report.candidates = generateCandidates(prepared.map(p => p.idea), current);

  const summaries = summarizeWork(current);
  const references = new Map(summaries.map(({ ref }) => [ref.key, ref]));
  const saved = await pool(prepared, async ({ idea, snapshot, snapshotReadable, historyReadable }) => {
    try {
      idea.historyReadable = historyReadable;
      // Text matches are for review only. Keep them separate from the score's structured overlap.
      idea.relatedCandidates = report.candidates.flatMap(candidate => {
        const ref = references.get(candidate.key);
        return candidate.ideaId === idea.id && ref ? [ref] : [];
      });
      const currentRelated = relatedWork(idea, summaries);
      if (!idea.blockers.length) {
        // No evaluation is stored for unscored ideas. Preserve related evidence for review.
        idea.relatedCandidates = [...new Map([...idea.relatedCandidates,
          ...currentRelated.map(work => work.ref)].map(ref => [ref.url, ref])).values()].slice(0, 10);
      } else {
        const confluenceKeyPages = matchingPages(idea, pages);
        const signals = buildSignals(idea, currentRelated, confluenceKeyPages, nowMs);
        if (snapshotReadable && needsSnapshot(snapshot, idea.blockers)) {
          try {
            await store.appendSnapshot({
              ideaId: idea.id, capturedAt: at,
              blockers: idea.blockers.map(({ key, statusCategory }) => ({ key, statusCategory })),
            });
          } catch (error) {
            report.errors.push(storageError(error, idea.id));
          }
        }
        const score = sparkScore({
          idea, signals, currentRelated, confluenceAvailable: available, confluenceKeyPages,
          suppressed: isSuppressed(idea, undefined, nowMs), nowMs,
        });
        idea.evaluation = {
          evaluatedAt: at, score, signals, currentRelated,
          confluence: {
            configured: report.integrations.confluence !== "not_configured", available,
            pages: confluenceKeyPages.slice(0, 50).map(page => page.ref),
          },
        };
      }
      const decision = await store.getDecision(idea.id);
      await store.saveIdea(idea);
      return withCurrentDecision(idea, decision, nowMs);
    } catch (error) {
      report.errors.push(storageError(error, idea.id));
      return undefined;
    }
  });
  report.ideas = saved.filter((idea): idea is Idea => idea !== undefined);
  return { ...report, ok: true };
}

export async function runAnalysisCore(run: Run, services?: Dependencies): Promise<RunAnalysisResponse> {
  const { projectKey, nowMs } = run;
  const report: AnalysisReport = {
    ideas: [], candidates: [], errors: [], historyReadable: true,
    integrations: { jira: "unavailable", confluence: "not_configured" },
  };
  if (typeof projectKey !== "string" || !new RegExp(PROJECT_PATTERN).test(projectKey)) {
    return failed(report, "VALIDATION", "Invalid Jira project key.");
  }
  const id = (run.installation ?? "") + ":" + projectKey;
  if (active.has(id)) return failed(report, "RATE_LIMITED", "Analysis already running.", 60);
  active.add(id);
  try {
    const deps = services ?? { ...createClients(undefined, { retrySearch: false }), store: repository };
    const remaining = (last: string | void) =>
      last ? Math.ceil((Date.parse(last) + 60_000 - nowMs) / 1000) : 0;
    const limited = (seconds: number) =>
      failed(report, "RATE_LIMITED", "Please wait before the next analysis.", seconds);
    const seconds = remaining(await deps.store.getScanLast(projectKey));
    if (seconds > 0) return limited(seconds);
    // Reserve the frozen start time once. Do not overwrite a newer run at completion.
    const raced = remaining(await deps.store.saveScanLast(projectKey, new Date(nowMs).toISOString()));
    if (raced > 0) return limited(raced);
    return await analyze(run, deps, report);
  } catch (error) {
    const row = storageError(error, projectKey);
    report.errors.push(row);
    return failed(report, row.code, row.message);
  } finally {
    active.delete(id);
  }
}

export function runAnalysis(request: RunAnalysisRequest, installation?: string) {
  return runAnalysisCore({ projectKey: request?.projectKey, nowMs: Date.now(), installation });
}
