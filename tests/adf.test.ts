import { expect, it } from "vitest";
import { adfToBlocks, extract } from "../src/engine/extract";
import type { AdfNode } from "../src/types/jira";

const text = (text: string): AdfNode => ({ type: "text", text });
const node = (type: string, ...content: AdfNode[]): AdfNode => ({ type, content });

it("separates inline labels across hard breaks and confines blocker matches", () => {
  const description = node("doc", node("paragraph",
    text("Problem: Slow"), node("hardBreak"), text("Idea: Cache"),
    node("hardBreak"), text("Blocked by: DB-4"), node("hardBreak"), text("Decision: DB-5"),
  ));
  expect(extract({ fields: { description } })).toMatchObject({
    extractionMethod: "section", problem: "Slow", proposedSolution: "Cache",
    blockers: [{ key: "DB-4" }], rejectionNote: "DB-5",
  });
});

it("flattens rich content, lists and unknown wrappers in order", () => {
  const doc = node("doc",
    node("heading", text("Background")),
    node("extension", node("paragraph",
      { type: "mention", attrs: { text: "Ali" } }, { type: "hardBreak" },
      { type: "inlineCard", attrs: { url: "https://example.org" } })),
    node("bulletList", node("listItem", node("paragraph", text("Item")))),
    node("codeBlock", text("foo()")),
    node("table", node("tableRow", ...["one", "two"].map(value =>
      node("tableCell", node("paragraph", text(value)))))),
  );
  expect(adfToBlocks(doc).map(b => b.text)).toEqual([
    "Background", "@Ali\nhttps://example.org", "- Item", "foo()", "one two",
  ]);
});

it("recognizes fully bold labels and stops bodies at unrelated headings", () => {
  const description = node("doc",
    node("paragraph", { ...text("Why"), marks: [{ type: "strong" }] }),
    node("paragraph", text("Slow")),
    node("heading", text("Other")), node("paragraph", text("Ignored")),
    node("heading", text("Approach")), node("paragraph", text("Cache")),
  );
  expect(extract({ fields: { description } })).toMatchObject({
    problem: "Slow", proposedSolution: "Cache", extractionMethod: "section",
  });
});

it("bounds flattened input and handles null or empty documents", () => {
  expect(adfToBlocks(null)).toEqual([]);
  expect(adfToBlocks(node("doc"))).toEqual([]);
  const blocks = adfToBlocks(node("doc", node("paragraph", text("x".repeat(21000))),
    node("paragraph", text("Blockers: AB-1"))));
  expect(blocks).toHaveLength(1);
  expect(blocks[0].text).toHaveLength(20000);
});
