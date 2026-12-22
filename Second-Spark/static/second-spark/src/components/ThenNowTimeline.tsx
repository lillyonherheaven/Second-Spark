import type { Idea, SourceRef } from "../../../../src/types/domain";
import { RecordLink } from "./EvidenceMargin";
import { displayDate } from "./SourceChip";

export function ThenNowTimeline({ idea }: { idea: Idea }) {
  const events = new Map<string, { at: string; label: string; url: string }>();
  function add(at: string | undefined, label: string, url: string) {
    if (at && Number.isFinite(Date.parse(at))) events.set(url + at + label, { at, label, url });
  }
  const original = idea.sourceRefs.find(ref => ref.key === idea.jiraKey);
  add(original?.createdAt, idea.jiraKey + " created", idea.url);
  add(idea.shelvedAt, idea.jiraKey + " parked", idea.url);
  for (const b of idea.blockers) add(b.resolvedAt, b.key + " resolved", b.ref.url);
  const work = (ref: SourceRef) => {
    add(ref.createdAt, (ref.key ?? ref.title) + " created", ref.url);
    if (ref.updatedAt !== ref.createdAt) add(ref.updatedAt, (ref.key ?? ref.title) + " updated", ref.url);
  };
  idea.evaluation?.currentRelated.forEach(({ ref }) => work(ref));
  idea.relatedCandidates?.forEach(work);
  idea.evaluation?.confluence.pages.forEach(ref => add(ref.updatedAt, ref.title + " updated", ref.url));
  const sorted = [...events.values()].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  if (!sorted.length) return null;
  return <section className="timeline">
    <h2>Timeline</h2>
    <ol>{sorted.map(({ at, label, url }, index) =>
      <li key={index}>
        <svg width="16" height="100%" aria-hidden="true">
          <line x1="8" x2="8" y1={index ? "0" : "50%"} y2={index === sorted.length - 1 ? "50%" : "100%"} />
          <circle cx="8" cy="50%" r="4" />
        </svg>
        <time dateTime={at}>{displayDate(at)}</time>
        <RecordLink url={url}>{label} ↗</RecordLink>
      </li>)}</ol>
  </section>;
}
