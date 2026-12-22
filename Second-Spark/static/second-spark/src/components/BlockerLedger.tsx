import type { Blocker, DiffRow } from "../../../../src/types/domain";
import { components } from "../motion/tokens";
import { RecordLink } from "./EvidenceMargin";
import { displayDate } from "./SourceChip";

export function BlockerLedger({ rows, blockers }: { rows: DiffRow[]; blockers: Blocker[] }) {
  if (!rows.length) return <p className="hint">No blockers recorded.</p>;
  return <div className="ledger" role="list" aria-label="Blocker ledger">
    {rows.map(row => {
      const b = blockers.find(item => item.key === row.key);
      const url = row.sources.find(source => source.url)?.url || b?.ref.url;
      const done = b?.nowState === "resolved";
      return <div className="ledger-entry" role="listitem" key={row.key}>
        <RecordLink url={url} className="ledger-then">
          <span className="mobile-label meta">When it was parked</span>
          <span><b>{row.key}</b> · {row.label} ↗</span>
          <span className="state-line">
            <span className={"state-" + (b?.thenState ?? "unknown")}>{row.then}</span>
            <span className={"meta provenance prov-" + row.provenance}>
              {components.provenance[row.provenance].label}
              {row.provenance === "observed" && row.thenAt && " (" + displayDate(row.thenAt) + ")"}
            </span>
          </span>
          {row.note === "resolved-before-parking" && <small>Done before parking · not a reason for shelving</small>}
        </RecordLink>
        <svg className="connector" aria-hidden="true" viewBox="0 0 50 16" fill="none" stroke="currentColor">
          <path data-link-line d="M1 8H48m-6-5 6 5-6 5" />
        </svg>
        <div data-now-row>
          <RecordLink url={url} className="ledger-now">
            <span className="mobile-label meta">Today</span>
            <span className="state-line">
              <span className={"state-" + (b?.nowState ?? "unknown")} data-done-chip={done || undefined}>
                {row.now}
              </span>
              {row.resolvedAt && <time dateTime={row.resolvedAt}>{displayDate(row.resolvedAt)}</time>}
            </span>
            {row.resolvedBy?.displayName && <span>by {row.resolvedBy.displayName}</span>}
            {row.note === "unavailable" && <small>Blocker history or status unavailable</small>}
            <span className="sr-only">View {row.key}</span>
          </RecordLink>
        </div>
      </div>;
    })}
  </div>;
}
