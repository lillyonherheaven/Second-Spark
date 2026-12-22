import { expect, it, vi } from "vitest";
import {
  guarded, readChangelog, readComponents, readCreated, readIssue, readIssueLinks, readIssueTypes,
  readLinkTypes, readPages, readPermissions, readProjects, readSearch, readSpaces, readTransitions,
} from "../src/integrations/response-guards";

it("distinguishes empty results from malformed or inaccessible fields", () => {
  expect(readSearch({ issues: [] })?.items).toEqual([]);
  expect(readSearch({})).toBeUndefined();
  expect(readSearch({ issues: [{ key: "DEMO-1", fields: { labels: [1] } }] })).toBeUndefined();
  expect(readIssue({ key: "DEMO-1", fields: { description: { type: "doc", content: [null] } } })).toBeUndefined();
  expect(readChangelog({ values: [] })?.items).toEqual([]);
  expect(readChangelog({ histories: [{ items: [], created: "2026-12-20T12:00:00Z" }] })?.items).toHaveLength(1);
  expect(readChangelog({ values: null })).toBeUndefined();
  expect(readIssueLinks({ fields: {} })).toBeUndefined();
  expect(readCreated({ id: "123" })).toBeUndefined();
  expect(readPermissions({ permissions: { VIEW: { havePermission: "false" } } })).toBeUndefined();
  expect(readLinkTypes({ issueLinkTypes: [{ name: "unknown" }] })).toBeUndefined();
  expect(readTransitions({ transitions: [{ id: "1", to: { statusCategory: 1 } }] })).toBeUndefined();
});

it("accepts documented collection alternatives and validates every entry", () => {
  const types = [{ id: "3", name: "Task" }];
  expect(readIssueTypes({ issueTypes: types })?.items).toEqual(types);
  expect(readIssueTypes({ values: types })?.items).toEqual(types);
  expect(readIssueTypes({ values: [{}] })).toBeUndefined();
  expect(readProjects({ values: [{ key: "SP" }] })?.items).toHaveLength(1);
  expect(readComponents([{ name: "API" }])?.items).toHaveLength(1);
  expect(readSpaces({ results: [{ key: "DOC" }] })).toBeUndefined();
  expect(readPages({ results: [{ id: "123", title: "Private" }] })).toBeUndefined();
});

it("logs only the operation and redacted sample shape on guard failure", () => {
  const log = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    const result = guarded("searchIssues", readSearch, { "private-person": { body: "secret-text" } });
    expect(result).toMatchObject({ ok: false, code: "GUARD_FAILED" });
    expect(log).toHaveBeenCalledWith("GUARD_FAILED", "searchIssues", "object(1 fields)");
    expect(JSON.stringify([result, log.mock.calls])).not.toMatch(/private-person|secret-text/);
  } finally {
    log.mockRestore();
  }
});
