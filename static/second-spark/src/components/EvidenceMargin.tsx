import { useState, type ReactNode } from "react";
import type { Idea, SourceRef } from "../../../../src/types/domain";
import { openExternal } from "../bridge/invoke";
import { displayDate } from "./SourceChip";

export function RecordLink({ url, children, className = "" }: {
  url?: string; children: ReactNode; className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!url) return <span className={className}>{children}</span>;
  return <>
    <button type="button" className={"record-link " + className} onClick={() => {
      setFailed(false);
      void openExternal(url).catch(() => setFailed(true));
    }}>{children}</button>
    {failed && <span role="alert">Could not open the source.</span>}
  </>;
}

export function EvidenceMargin({ idea, evidence }: { idea: Idea; evidence: SourceRef[] }) {
  const refs = new Map<string, SourceRef>();
  for (const source of [...evidence, ...idea.blockers.map(b => b.ref), ...idea.sourceRefs,
    ...(idea.relatedCandidates ?? []), ...(idea.evaluation?.confluence.pages ?? [])]) {
    if (source.url && !refs.has(source.url)) refs.set(source.url, source);
  }
  if (!refs.size) return null;
  return <section className="evidence">
    <h2>Evidence</h2>
    {[...refs.values()].map(ref => {
      const signal = idea.evaluation?.signals.find(s => s.sourceRef.url === ref.url);
      const blocker = idea.blockers.find(b => b.key === ref.key);
      const date = signal?.observedAt ?? blocker?.resolvedAt ?? ref.updatedAt ?? ref.createdAt;
      // The signal timestamp already appears in the date line.
      const excerpt = ref.excerpt || signal?.evidence.replace(" at " + signal.observedAt + ".", ".");
      return <article key={ref.url}>
        <RecordLink url={ref.url}>
          <span className="meta">{ref.product} · {ref.key ?? ref.id} ↗</span>
          <strong>{ref.title}</strong>
        </RecordLink>
        {date && <time dateTime={date}>{displayDate(date)}</time>}
        {excerpt && <p>{excerpt}</p>}
      </article>;
    })}
  </section>;
}
