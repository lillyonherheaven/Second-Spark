import { useState } from "react";
import type { BlockerState, SourceRef } from "../../../../src/types/domain";
import { openExternal } from "../bridge/invoke";
import { components } from "../motion/tokens";

export interface SourceChipProps {
  source: SourceRef;
  kind: "original" | "blocker" | "related" | "page";
  state?: BlockerState;
  date?: string;
}

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" });
export function displayDate(value?: string) {
  return value && Number.isFinite(Date.parse(value)) ? dateFormat.format(new Date(value)) : "Date unknown";
}

export function SourceChip({ source, kind, state = "unknown", date }: SourceChipProps) {
  const [failed, setFailed] = useState(false);
  const chars = Array.from(source.title);
  const title = chars.length > 32 ? chars.slice(0, 31).join("") + "…" : source.title;
  const when = date ?? source.updatedAt ?? source.createdAt;
  const product = source.product === "jira" ? "Jira" : "Confluence";

  return (
    <div className="source">
      <button className="source-chip" type="button" data-kind={kind} title={source.title}
        onClick={() => {
          setFailed(false);
          void openExternal(source.url).catch(() => setFailed(true));
        }}>
        <span className="product-glyph" aria-hidden="true">{product[0]}</span>
        <span className="sr-only">{product} {kind}</span>
        <b>{source.key ?? source.id}</b>
        <span className="source-title">{title}</span>
        <span className={"state-" + state}>{components.blockerState[state].label}</span>
        <time dateTime={when}>{displayDate(when)}</time>
        <span aria-hidden="true">↗</span>
      </button>
      {failed && <span role="alert">This source has no valid web address.</span>}
    </div>
  );
}
