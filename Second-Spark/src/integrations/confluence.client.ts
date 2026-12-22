import api, { route } from "@forge/api";
import type { ConfluenceSpace } from "../types/confluence";
import type { SourceRef } from "../types/domain";
import { ClientRun, collect, invalid, pageSize, readPages, readSpaces,
  type Decoder, type Page, type Result, type StoragePage } from "./response-guards";

export interface TransientPage {
  ref: SourceRef;
  keys: string[];
  raw: string;
}

function cursorFrom(next?: string | null) {
  if (!next) return undefined;
  try {
    // Never forward the authority, path, or arbitrary parameters from a response link.
    return new URL(next, "https://cursor.invalid").searchParams.get("cursor") || null;
  } catch {
    return null;
  }
}

const spaces: Decoder<Page<ConfluenceSpace>> = raw => {
  const value = readSpaces(raw);
  if (!value) return;
  const token = cursorFrom(value._links?.next);
  if (token === null) return;
  return { items: value.results, nextPageToken: token };
};

function pageUrl(page: StoragePage, base?: string) {
  const root = page._links?.base ?? base;
  const path = page._links?.webui ?? "/pages/" + encodeURIComponent(page.id);
  if (!/^\/(?!\/)/.test(path) || path.includes("\\")) return;
  try {
    const origin = root ? new URL(root) : undefined;
    if (origin && (origin.protocol !== "https:" || origin.username || origin.password)) return;
    const prefix = path.startsWith("/wiki/") ? "" : "/wiki";
    return (origin?.origin ?? "") + prefix + path;
  } catch {
    return;
  }
}

const pages: Decoder<Page<TransientPage>> = raw => {
  const value = readPages(raw);
  if (!value) return;
  const token = cursorFrom(value._links?.next);
  if (token === null) return;
  const items: TransientPage[] = [];
  for (const page of value.results) {
    const url = pageUrl(page, value._links?.base);
    const updatedAt = page.version.createdAt;
    if (!url || !Number.isFinite(Date.parse(updatedAt))) return;
    const storage = page.body.storage.value;
    items.push({
      ref: { product: "confluence", id: page.id, title: page.title, url, updatedAt },
      keys: [...new Set(storage.match(/\b[A-Z][A-Z0-9_]{1,9}-\d+\b/g) ?? [])],
      raw: storage,
    });
  }
  return { items, nextPageToken: token };
};

export class ConfluenceClient {
  constructor(private readonly run = new ClientRun()) {}

  async listSpaces(query = "", cursor?: string): Promise<Result<ConfluenceSpace[]>> {
    if (typeof query !== "string" || (cursor !== undefined && typeof cursor !== "string")) {
      return invalid("Invalid space filter");
    }
    const filter = query.trim().toLowerCase();
    return collect<ConfluenceSpace>(async (_, token) => {
      const params = new URLSearchParams({ limit: String(pageSize) });
      if (token) params.set("cursor", token);
      const result = await this.run.request("spaces", "GET",
        () => api.asUser().requestConfluence(route`/wiki/api/v2/spaces?${params}`, { method: "GET" }), spaces);
      if (!result.ok || !filter) return result;
      const items = result.data.items.filter(space =>
        space.key?.toLowerCase().includes(filter) || space.name?.toLowerCase().includes(filter));
      return { ok: true, data: { ...result.data, items } };
    }, cursor);
  }

  async listSpacePages(spaceId: string): Promise<Result<TransientPage[]>> {
    if (typeof spaceId !== "string" || !/^\d{1,20}$/.test(spaceId)) return invalid("Invalid Confluence space ID");
    const result = await collect<TransientPage>((_, token) => {
      const params = new URLSearchParams({ limit: String(pageSize), "body-format": "storage" });
      if (token) params.set("cursor", token);
      return this.run.request("spacePages", "GET", () => api.asUser().requestConfluence(
        route`/wiki/api/v2/spaces/${spaceId}/pages?${params}`, { method: "GET" }), pages);
    });
    for (const { ref } of result.ok ? result.data : result.partial ?? []) {
      this.run.summaries.set("confluence:" + ref.id, ref.title);
    }
    return result;
  }
}
