import type { BriefEvidence, RevivalBrief, SparkScore } from "../types/domain";
import type { AdfNode } from "../types/jira";
import { plainText } from "./normalize";

type Line = Pick<BriefEvidence, "text"> & { sourceUrl?: string };

function paragraph(line: Line, limit: number, suffix: string, links: boolean): AdfNode {
  const clean = plainText(line.text).replace(/[<>\p{Cc}]/gu, "") || "—";
  const text = (clean.length > limit ? clean.slice(0, limit - 1).replace(/[\uD800-\uDBFF]$/, "") + "…" : clean) + suffix;
  const node: AdfNode = { type: "text", text };
  const href = line.sourceUrl;
  if (links && href && /^(https?:\/\/|\/(?!\/))[^\s<>"\\]+$/i.test(href)) {
    node.marks = [{ type: "link", attrs: { href } }];
  }
  return { type: "paragraph", content: [node] };
}

export function buildAdf(brief: RevivalBrief, score: SparkScore): AdfNode {
  const points = score.components.map(c => c.name + " " + c.contribution.toFixed(2)).join(", ");
  const summary = score.value + "/100 (" + score.band + "), formula " + score.formulaVersion + ". " + points;
  // Bound the serialized document as well as visible text. Keep all headings and the score.
  function render(count: number, limit: number, links: boolean) {
    const content: AdfNode[] = [];
    function section(title: string, lines: Line[], length = limit) {
      content.push({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: title }] });
      if (!lines.length) lines = [{ text: "None recorded." }];
      lines.slice(0, count).forEach((item, i) => {
        const suffix = i === count - 1 && lines.length > count ? " +" + (lines.length - count) + " more" : "";
        content.push(paragraph(item, length, suffix, links));
      });
    }
    section("Problem", [brief.problem]);
    section("Original blocker", brief.originalBlockers);
    section("What changed", [...brief.whatChanged, ...brief.confluenceContext]);
    section("Proposed next step", [brief.proposedNextStep], Math.max(500, limit));
    section("Source links", brief.sourceLinks.map(ref => ({ text: ref.title || ref.url, sourceUrl: ref.url })));
    section("Evidence score", [{ text: summary }], 500);
    section("Not verified", brief.notVerified.map(text => ({ text })));
    return { version: 1, type: "doc", content };
  }
  for (const count of [10, 8, 5, 3, 1]) {
    const doc = render(count, count * 100, true);
    if (JSON.stringify(doc).length < 8000) return doc;
  }
  return render(1, 80, false);
}
