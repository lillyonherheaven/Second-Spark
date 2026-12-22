import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { evaluated, NOW } from "../../../tests/fixtures/demo-field-diagnostics";
import { buildDiffCard } from "../../../src/engine/diff";
import { DiffCard } from "../src/components/DiffCard";

it("renders bounded source chips with explicit states for related work and pages", () => {
  const idea = evaluated();
  const title = "A".repeat(45);
  const related = { ...idea.evaluation.currentRelated[0].ref, title };
  const record = { ...idea, relatedCandidates: [related] };
  const html = renderToStaticMarkup(<DiffCard idea={record} diff={buildDiffCard(record, NOW)} />);
  expect(html).toContain('data-kind="page"');
  expect(html).toContain('data-kind="related"');
  expect(html).toContain("A".repeat(31) + "…");
  expect(html.match(/>Unknown</g)).toHaveLength(2);
  expect(html).toContain("DEMO-4");
});
