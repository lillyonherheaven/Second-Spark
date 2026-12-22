import Ajv from "ajv";
import type { APIResponse } from "@forge/api";
import type {
  JiraIssue, JiraIssueLink, JiraIssueType, JiraLinkType, JiraProject, JiraTransition,
  JiraComponent, JiraChangelogHistory,
} from "../types/jira";
import type { ConfluenceSpace } from "../types/confluence";

export type ClientCode = "VALIDATION" | "INSTALL_REQUIRED" | "FORBIDDEN" | "UNAVAILABLE" |
  "RATE_LIMITED" | "UPSTREAM" | "NETWORK" | "GUARD_FAILED";
export interface Failure {
  ok: false;
  code: ClientCode;
  message: string;
  status?: number;
  retryAfterSeconds?: number;
  fieldErrors?: Record<string, string>;
}
export type Result<T> = { ok: true; data: T; truncated?: boolean; nextCursor?: string }
  | (Failure & { partial?: T });
export const invalid = (message: string): Failure => ({ ok: false, code: "VALIDATION", message });

export type Decoder<T> = (raw: unknown) => T | undefined;
export interface Page<T> {
  items: T[];
  nextPageToken?: string;
  isLast?: boolean;
  total?: number;
  startAt?: number;
  nextPage?: string;
}

const ajv = new Ajv({ ownProperties: true });
const string = { type: "string" };
const nonempty = { type: "string", minLength: 1 };
const integer = { type: "integer", minimum: 0 };
const boolean = { type: "boolean" };
const array = (items: object) => ({ type: "array", items });
const nullable = (schema: object) => ({ anyOf: [schema, { type: "null" }] });
const object = (properties: Record<string, object>, required: string[] = []) =>
  ({ type: "object", properties, required });
function decode<T>(schema: object): Decoder<T> {
  const valid = ajv.compile<T>(schema);
  return raw => valid(raw) ? raw : undefined;
}

const pagination = { startAt: integer, total: integer, isLast: boolean, nextPageToken: nonempty, nextPage: nonempty };
function paged<T>(item: object, names: string[], allowArray = false): Decoder<Page<T>> {
  const alternatives = names.map(name => ({
    name,
    read: decode<Record<string, T[]> & Omit<Page<T>, "items">>(
      object({ ...pagination, [name]: array(item) }, [name])),
  }));
  const bare = allowArray ? decode<T[]>(array(item)) : undefined;
  return raw => {
    const items = bare?.(raw);
    if (items) return { items, isLast: true };
    for (const { name, read } of alternatives) {
      const result = read(raw);
      if (result) {
        const { nextPageToken, startAt, total, isLast, nextPage } = result;
        return { items: result[name], nextPageToken, startAt, total, isLast, nextPage };
      }
    }
    return undefined;
  };
}

const named = { id: nonempty, name: nonempty };
const user = object({ accountId: string, displayName: string });
const project = object({ ...named, key: nonempty }, ["key"]);
const issueType = object({ ...named, subtask: boolean }, ["id", "name"]);
const component = object(named, ["name"]);
const status = object({ ...named, statusCategory: object({ key: string, name: string }) });
const linkType = object({ ...named, inward: nonempty, outward: nonempty }, ["name", "inward", "outward"]);
const issueKey = { type: "string", pattern: "^[A-Z][A-Z0-9_]{1,9}-[0-9]+$" };
const baseFields = {
  summary: string, status, created: string, updated: string, resolutiondate: nullable(string),
  project, components: array(component), labels: array(string), issuetype: issueType,
};
const base = { id: nonempty, key: issueKey, self: string };
const linked = object({ ...base, fields: object(baseFields) }, ["key"]);
const link = { id: string, type: linkType, inwardIssue: linked, outwardIssue: linked };
const issueLink = { anyOf: [
  object(link, ["type", "inwardIssue"]), object(link, ["type", "outwardIssue"]),
] };
const adf = object({
  type: nonempty, text: string, attrs: { type: "object" },
  marks: array({ $ref: "adf" }), content: array({ $ref: "adf" }),
}, ["type"]);
ajv.addSchema(adf, "adf");
const issueFields = object({
  ...baseFields, description: nullable({ anyOf: [string, { $ref: "adf" }] }),
  resolution: nullable(object(named)), assignee: nullable(user), creator: nullable(user),
  reporter: nullable(user), issuelinks: array(issueLink),
});
const issue = object({ ...base, fields: issueFields }, ["key"]);
const history = object({
  id: string, created: string, author: nullable(user),
  items: array(object({ field: string, fieldId: string, from: nullable(string), fromString: nullable(string),
    to: nullable(string), toString: nullable(string) })),
}, ["created", "items"]);

export const readIssue = decode<JiraIssue>(object({ ...base, fields: issueFields }, ["key", "fields"]));
export const readCreated = decode<{ id: string; key: string; self?: string }>(object(base, ["id", "key"]));
const searchPage = paged<JiraIssue>(issue, ["issues"]);
export const readSearch: Decoder<Page<JiraIssue>> = raw => {
  const page = searchPage(raw);
  // Enhanced JQL has no offset fallback. Missing tokens must not repeat page one.
  if (!page || (page.isLast === false && !page.nextPageToken)) return;
  return { ...page, isLast: page.isLast ?? !page.nextPageToken };
};
export const readChangelog = paged<JiraChangelogHistory>(history, ["values", "histories"]);
export const readProjects = paged<JiraProject>(project, ["values", "projects"], true);
export const readIssueTypes = paged<JiraIssueType>(issueType, ["issueTypes", "values"]);
export const readComponents = paged<JiraComponent>(component, ["values", "components"], true);
export const readLinkTypes = decode<{ issueLinkTypes: JiraLinkType[] }>(
  object({ issueLinkTypes: array(linkType) }, ["issueLinkTypes"]));
export const readIssueLinks = decode<{ fields: { issuelinks: JiraIssueLink[] } }>(
  object({ fields: object({ issuelinks: array(issueLink) }, ["issuelinks"]) }, ["fields"]));
export const readTransitions = decode<{ transitions: JiraTransition[] }>(
  object({ transitions: array(object({
    ...named, to: status, fields: object({ resolution: object({ allowedValues: array(object(named)) }) }),
  }, ["id", "to"])) }, ["transitions"]));
export const readPermissions = decode<{ permissions: Record<string, { havePermission: boolean }> }>(
  object({ permissions: { type: "object", additionalProperties: object({ havePermission: boolean }, ["havePermission"]) } },
    ["permissions"]));

const links = object({ base: string, webui: string, next: nullable(nonempty) });
interface Collection<T> { results: T[]; _links?: { base?: string; next?: string | null } }
export interface StoragePage {
  id: string;
  title: string;
  version: { createdAt: string };
  body: { storage: { value: string } };
  _links?: { webui?: string; base?: string };
}
export const readSpaces = decode<Collection<ConfluenceSpace>>(
  object({ results: array(object({ ...named, key: nonempty }, ["id", "key", "name"])), _links: links }, ["results"]));
export const readPages = decode<Collection<StoragePage>>(object({
  results: array(object({
    id: nonempty, title: string, version: object({ createdAt: nonempty }, ["createdAt"]),
    body: object({ storage: object({ value: string }, ["value"]) }, ["storage"]), _links: links,
  }, ["id", "title", "version", "body"])), _links: links,
}, ["results"]));

export type Single<T> = { ok: true; data: T } | Failure;

export function guarded<T>(operation: string, read: Decoder<T>, raw: unknown): Single<T> {
  const data = read(raw);
  if (data !== undefined) return { ok: true, data };
  // No URLs, values, keys, identifiers or raw bodies enter diagnostics.
  const sample = raw === null ? "null" : Array.isArray(raw) ? "array(" + raw.length + ")"
    : typeof raw === "object" ? "object(" + Object.keys(raw).length + " fields)" : typeof raw;
  console.warn("GUARD_FAILED", operation, sample);
  return { ok: false, code: "GUARD_FAILED", message: "Unexpected response shape for " + operation };
}

function failure(status: number, retryAfter: string | null): Failure {
  const code: ClientCode = status === 400 ? "VALIDATION" : status === 401 ? "INSTALL_REQUIRED"
    : status === 403 ? "FORBIDDEN" : status === 404 ? "UNAVAILABLE" : status === 429 ? "RATE_LIMITED" : "UPSTREAM";
  const error: Failure = { ok: false, code, status, message: "Atlassian request returned HTTP " + status };
  if (status === 429 && retryAfter) {
    const seconds = /^\d+$/.test(retryAfter) ? Number(retryAfter)
      : Math.ceil((Date.parse(retryAfter) - Date.now()) / 1000);
    if (Number.isFinite(seconds)) error.retryAfterSeconds = Math.max(0, seconds);
  }
  return error;
}

export const pageSize = 50;
export const pageCap = 3;
export type Wait = (milliseconds: number) => Promise<void>;

// Create once per resolver invocation. No cross-user cache or global queue.
export class ClientRun {
  readonly summaries = new Map<string, string>();
  private active = 0;
  private readonly queue: Array<() => void> = [];
  constructor(private readonly wait: Wait = ms => new Promise(resolve => setTimeout(resolve, ms))) {}

  private async slot<T>(work: () => Promise<T>): Promise<T> {
    if (this.active < 3) this.active++;
    else await new Promise<void>(resume => this.queue.push(resume));
    try {
      return await work();
    } finally {
      const next = this.queue.shift();
      if (next) next();
      else this.active--;
    }
  }

  async request<T>(operation: string, kind: "GET" | "SEARCH" | "WRITE",
    send: () => Promise<APIResponse>, read: Decoder<T>): Promise<Single<T>> {
    for (let attempt = 0; ; attempt++) {
      const result = await this.slot(async (): Promise<Single<T>> => {
        try {
          const response = await send();
          if (!response.ok) {
            const error = failure(response.status, response.headers?.get("Retry-After") ?? null);
            if (response.status === 400 && kind === "WRITE") {
              const body: unknown = await response.json().catch(() => undefined);
              if (body && typeof body === "object") {
                if ("errors" in body && body.errors && typeof body.errors === "object") {
                  const fields: Record<string, string> = {};
                  for (const [key, value] of Object.entries(body.errors)) {
                    if (typeof value === "string") fields[key] = value.slice(0, 500);
                  }
                  error.fieldErrors = fields;
                }
                if ("errorMessages" in body && Array.isArray(body.errorMessages) && typeof body.errorMessages[0] === "string") {
                  error.message = body.errorMessages[0].slice(0, 500);
                } else if (error.fieldErrors) error.message = Object.values(error.fieldErrors)[0] ?? error.message;
              }
            }
            return error;
          }
          if (read === noContent) return guarded(operation, read, null);
          const raw: unknown = await response.json();
          return guarded(operation, read, raw);
        } catch (error) {
          if (error instanceof SyntaxError) return guarded(operation, read, undefined);
          if (error instanceof Error && error.name === "NeedsAuthenticationError") {
            return failure(401, null);
          }
          return { ok: false, code: "NETWORK", message: "Atlassian request did not complete" };
        }
      });
      if (result.ok || kind === "WRITE" || attempt >= 2) return result;
      if (result.code !== "NETWORK" && result.code !== "RATE_LIMITED" &&
          !(result.status && result.status >= 500 && result.status < 600)) return result;
      const delay = Math.max(250 * 2 ** attempt, (result.retryAfterSeconds ?? 0) * 1000);
      // A timer beyond the platform's integer range would otherwise retry immediately.
      if (delay > 2_147_483_647) return result;
      await this.wait(delay);
    }
  }
}

export const noContent: Decoder<null> = () => null;

export async function collect<T>(
  fetchPage: (start: number, token?: string) => Promise<Single<Page<T>>>, initialToken?: string,
): Promise<Result<T[]>> {
  const data: T[] = [];
  let token = initialToken;
  let start = 0;
  const seen = new Set<string>();
  for (let index = 0; index < pageCap; index++) {
    if (token) seen.add(token);
    const result = await fetchPage(start, token);
    if (!result.ok) return data.length ? { ...result, partial: data } : result;
    const page = result.data;
    data.push(...page.items);
    start = (page.startAt ?? start) + page.items.length;
    token = page.nextPageToken;
    const more = token || page.nextPage || page.isLast === false || (page.total !== undefined && start < page.total);
    if (page.isLast || !more) return { ok: true, data };
    if (token ? seen.has(token) : !page.items.length) break;
  }
  return { ok: true, data, truncated: true, ...(token && { nextCursor: token }) };
}
