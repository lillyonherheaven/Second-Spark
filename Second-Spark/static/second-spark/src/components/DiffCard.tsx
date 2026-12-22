import { useRef } from "react";
import type { DiffCard as Diff, Idea, SourceRef } from "../../../../src/types/domain";
import { useReveal } from "../motion/useReveal";
import { BlockerLedger } from "./BlockerLedger";
import { SourceChip } from "./SourceChip";

function SourceGroup({ label, refs }: { label: string; refs: SourceRef[] }) {
  if (!refs.length) return null;
  return <div className="diff-sources">
    <p className="meta">{label}</p>
    {refs.map(ref => <SourceChip key={ref.url} source={ref}
      kind={ref.product === "confluence" ? "page" : "related"} />)}
  </div>;
}

export function DiffCard({ idea, diff }: { idea: Idea; diff: Diff }) {
  const scope = useRef<HTMLElement>(null);
  useReveal(scope, "then-now", idea.id);
  const related = idea.relatedCandidates ?? [];
  const overlaps = idea.evaluation?.currentRelated.map(work => work.ref)
    .filter(ref => !related.some(match => match.url === ref.url)) ?? [];
  return <section ref={scope} className="sheet diff-card" aria-label="Then and now">
    <div className="ledger-head" aria-hidden="true">
      <h2 data-then>When it was parked</h2><h2>Today</h2>
    </div>
    <BlockerLedger rows={diff.rows} blockers={idea.blockers} />
    <SourceGroup label="Confluence" refs={idea.evaluation?.confluence.pages ?? []} />
    <SourceGroup label="Related by shared terms, not proof" refs={related} />
    <SourceGroup label="Shared labels or components" refs={overlaps} />
    <footer>{diff.summary}</footer>
  </section>;
}
