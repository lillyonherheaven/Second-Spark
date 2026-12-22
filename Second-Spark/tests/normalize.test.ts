import { expect, it } from "vitest";
import { normalize, normalizeStorageText } from "../src/engine/normalize";
import { dropFrequent, phrases, tokenize } from "../src/engine/tokenize";

it("folds Unicode and storage markup without losing the original macro", () => {
  const raw = '<ac:structured-macro ac:name="jira"><ac:parameter ac:name="key">API-17</ac:parameter></ac:structured-macro>';
  expect(normalizeStorageText(raw)).toEqual({ raw, text: "api-17" });
  expect(normalize("<p>ＡＰＩ&nbsp; &amp;  <b>XML</b></p>")).toBe("api & xml");
});

it("keeps short acronyms, stems plurals and builds adjacent phrases", () => {
  const words = tokenize("The APIs, HTTPS and UI tests!");
  expect(words).toEqual(["api", "https", "ui", "test"]);
  expect(tokenize("IT uses DBMS and SaaS")).toEqual(["it", "use", "dbms", "saas"]);
  expect(phrases(words)).toEqual(["api https", "https ui", "ui test"]);
});

it("counts documents once and keeps terms at exactly half", () => {
  const docs = [["one", "one", "both"], ["both", "two"]];
  expect(dropFrequent(docs, 0.5)).toEqual([["one", "one"], ["two"]]);
  expect(docs[0]).toHaveLength(3);
});
