import api, { route, type Route } from "@forge/api";
import { DEMO_ROLES, type DemoRole } from "../types/domain";
import type { JiraChangelogHistory, JiraComponent, JiraIssue, JiraIssueLink, JiraIssueType, JiraLinkType, JiraTransition } from "../types/jira";
import { ConfluenceClient } from "./confluence.client";
import {
  ClientRun, collect, invalid, noContent, pageSize, readChangelog, readComponents, readCreated,
  readIssue, readIssueLinks, readIssueTypes, readLinkTypes, readPermissions, readProjects, readSearch,
  readTransitions, type Decoder, type Page, type Result, type Single, type Wait,
} from "./response-guards";

export type JqlParts =
  | { kind: "dormant"; projectKey: string; dormantDays: number; includeMarkedIdeas: boolean }
  | { kind: "current"; projectKey: string }
  | { kind: "blockers"; keys: readonly string[] }
  | { kind: "demo"; projectKey: string; role?: DemoRole }
  | { kind: "duplicate"; projectKey: string; proposalId: string };

const fields = ["summary", "description", "labels", "project", "status", "created", "updated",
  "resolutiondate", "assignee", "creator", "issuetype", "components", "issuelinks", "resolution"];
const headers = { Accept: "application/json", "Content-Type": "application/json" };
const projectKey = (key: string) => typeof key === "string" && /^[A-Z][A-Z0-9_]{1,9}$/.test(key);
const issueKey = (key: string) => typeof key === "string" && /^[A-Z][A-Z0-9_]{1,9}-\d+$/.test(key);
const validation = () => invalid("Invalid Jira identifier or request parameters");

export function buildJql(parts: JqlParts): string | undefined {
  if (!parts) return;
  if (parts.kind === "blockers") {
    if (!Array.isArray(parts.keys) || !parts.keys.length || !parts.keys.every(issueKey)) return;
    return "key in (" + [...new Set(parts.keys)].join(", ") + ")";
  }
  if (!projectKey(parts.projectKey)) return;
  const project = 'project = "' + parts.projectKey + '" AND ';
  switch (parts.kind) {
    case "demo":
      if (parts.role === undefined) return project + 'labels = "second-spark-demo"';
      if (!DEMO_ROLES.includes(parts.role)) return;
      return project + 'labels = "second-spark-demo-' + parts.role + '"';
    case "current": return project + "updated >= -30d ORDER BY updated DESC";
    case "dormant": {
      if (!Number.isSafeInteger(parts.dormantDays) || parts.dormantDays < 0 ||
          typeof parts.includeMarkedIdeas !== "boolean") return;
      const aged = "statusCategory = Done AND updated <= -" + parts.dormantDays + "d";
      return project + (parts.includeMarkedIdeas
        ? '(labels = "second-spark-dormant" OR (' + aged + "))" : aged) + " ORDER BY updated DESC";
    }
    case "duplicate":
      if (typeof parts.proposalId !== "string" || !/^[a-z0-9-]+$/.test(parts.proposalId)) return;
      return project + 'labels = "spark-proposal-' + parts.proposalId + '"';
  }
}

export interface CreateIssueBody {
  fields: {
    project: { key: string };
    issuetype: { id: string };
    summary: string;
    [field: string]: unknown;
  };
}
export interface CreateLinkBody {
  type: { name: string };
  inwardIssue: { key: string };
  outwardIssue: { key: string };
}

export class JiraClient {
  private readonly pendingIssues = new Map<string, Promise<Single<JiraIssue>>>();
  constructor(private readonly run = new ClientRun(), private readonly retrySearch = true) {}

  private get<T>(name: string, path: Route, decode: Decoder<T>) {
    return this.run.request(name, "GET", () => api.asUser().requestJira(path, { method: "GET" }), decode);
  }

  private write<T>(name: string, path: Route, body: unknown, decode: Decoder<T>) {
    return this.run.request(name, "WRITE", () => api.asUser().requestJira(path, {
      method: body === undefined ? "DELETE" : "POST", headers, body: JSON.stringify(body),
    }), decode);
  }

  private pages<T>(name: string, path: (params: URLSearchParams) => Route,
    decode: Decoder<Page<T>>, initial?: Record<string, string>) {
    return collect<T>((start, token) => {
      const params = new URLSearchParams({ ...initial, maxResults: String(pageSize) });
      if (token) params.set("nextPageToken", token);
      else if (start) params.set("startAt", String(start));
      return this.get(name, path(params), decode);
    });
  }

  private remember(issue: JiraIssue) {
    if (issue.key && issue.fields?.summary) this.run.summaries.set("jira:" + issue.key, issue.fields.summary);
  }

  async searchIssues(parts: JqlParts): Promise<Result<JiraIssue[]>> {
    const jql = buildJql(parts);
    if (!jql) return validation();
    const result = await collect<JiraIssue>((_, nextPageToken) =>
      this.run.request("searchIssues", this.retrySearch ? "SEARCH" : "WRITE", () =>
        api.asUser().requestJira(route`/rest/api/3/search/jql`, {
          method: "POST", headers,
          body: JSON.stringify({ jql, fields, maxResults: pageSize, nextPageToken }),
        }), readSearch));
    for (const issue of (result.ok ? result.data : result.partial ?? [])) this.remember(issue);
    return result;
  }

  async getIssue(key: string): Promise<Single<JiraIssue>> {
    if (!issueKey(key)) return validation();
    const pending = this.pendingIssues.get(key);
    if (pending) return pending;
    const request = this.get("getIssue", route`/rest/api/3/issue/${key}?fields=${fields.join(",")}`, readIssue);
    this.pendingIssues.set(key, request);
    try {
      const result = await request;
      if (result.ok && this.pendingIssues.get(key) === request) this.remember(result.data);
      return result;
    } finally {
      if (this.pendingIssues.get(key) === request) this.pendingIssues.delete(key);
    }
  }

  async getSourceSummary(key: string): Promise<Single<string>> {
    if (!issueKey(key)) return validation();
    const cached = this.run.summaries.get("jira:" + key);
    if (cached) return { ok: true, data: cached };
    const result = await this.getIssue(key);
    if (!result.ok) return result;
    const summary = result.data.fields?.summary;
    return summary ? { ok: true, data: summary }
      : { ok: false, code: "UNAVAILABLE", message: "Issue summary unavailable" };
  }

  async getChangelog(key: string): Promise<Result<JiraChangelogHistory[]>> {
    if (!issueKey(key)) return validation();
    return this.pages("changelog", params => route`/rest/api/3/issue/${key}/changelog?${params}`, readChangelog);
  }

  async getMyPermissions(key: string, permissions: readonly string[]) {
    if (!projectKey(key) || !Array.isArray(permissions) || !permissions.length ||
        !permissions.every(p => typeof p === "string" && /^[A-Z][A-Z0-9_]*$/.test(p))) return validation();
    return this.get("permissions",
      route`/rest/api/3/mypermissions?projectKey=${key}&permissions=${permissions.join(",")}`, readPermissions);
  }

  listProjects() {
    return this.pages("projects", params => route`/rest/api/3/project/search?${params}`, readProjects, { action: "create" });
  }

  async listIssueTypes(key: string): Promise<Result<JiraIssueType[]>> {
    if (!projectKey(key)) return validation();
    return this.pages("issueTypes", params => route`/rest/api/3/issue/createmeta/${key}/issuetypes?${params}`, readIssueTypes);
  }

  async listComponents(key: string): Promise<Result<JiraComponent[]>> {
    if (!projectKey(key)) return validation();
    return this.pages("components", params => route`/rest/api/3/project/${key}/component?${params}`, readComponents);
  }

  async listLinkTypes(): Promise<Single<JiraLinkType[]>> {
    const result = await this.get("linkTypes", route`/rest/api/3/issueLinkTypes`, readLinkTypes);
    return result.ok ? { ok: true, data: result.data.issueLinkTypes.filter(t => t.inward === t.outward) } : result;
  }

  async getIssueLinks(key: string): Promise<Single<JiraIssueLink[]>> {
    if (!issueKey(key)) return validation();
    const result = await this.get("issueLinks", route`/rest/api/3/issue/${key}?fields=issuelinks`, readIssueLinks);
    return result.ok ? { ok: true, data: result.data.fields.issuelinks } : result;
  }

  async getTransitions(key: string): Promise<Single<JiraTransition[]>> {
    if (!issueKey(key)) return validation();
    const result = await this.get("transitions",
      route`/rest/api/3/issue/${key}/transitions?expand=transitions.fields`, readTransitions);
    return result.ok ? { ok: true, data: result.data.transitions } : result;
  }

  async createIssue(body: CreateIssueBody) {
    if (!projectKey(body?.fields?.project?.key) || typeof body.fields.summary !== "string" ||
        !body.fields.summary.trim() || !/^\d+$/.test(body.fields.issuetype?.id)) return validation();
    return this.write("createIssue", route`/rest/api/3/issue`, body, readCreated);
  }

  async createLink(body: CreateLinkBody) {
    if (!issueKey(body?.inwardIssue?.key) || !issueKey(body?.outwardIssue?.key) ||
        typeof body.type?.name !== "string" || !body.type.name.trim()) return validation();
    const result = await this.write("createLink", route`/rest/api/3/issueLink`, body, noContent);
    this.pendingIssues.delete(body.inwardIssue.key);
    this.pendingIssues.delete(body.outwardIssue.key);
    return result;
  }

  async transitionIssue(key: string, transitionId: string, resolution?: { name: string } | { id: string }) {
    if (!issueKey(key) || !/^\d+$/.test(transitionId)) return validation();
    const result = await this.write("transitionIssue", route`/rest/api/3/issue/${key}/transitions`,
      { transition: { id: transitionId }, ...(resolution && { fields: { resolution } }) }, noContent);
    this.pendingIssues.delete(key);
    return result;
  }

  async deleteIssue(key: string) {
    if (!issueKey(key)) return validation();
    const result = await this.write("deleteIssue", route`/rest/api/3/issue/${key}`, undefined, noContent);
    this.pendingIssues.delete(key);
    this.run.summaries.delete("jira:" + key);
    return result;
  }
}

export function createClients(wait?: Wait, options: { retrySearch?: boolean } = {}) {
  const run = new ClientRun(wait);
  return { jira: new JiraClient(run, options.retrySearch), confluence: new ConfluenceClient(run) };
}
