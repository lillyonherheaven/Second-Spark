import type { Freshness } from "../../../../src/types/domain";
import { Icon } from "./IdeaFolioShell";

interface Props {
  freshness: Freshness;
  unblocked?: boolean;
  onAnalyze: () => void;
  disabled: boolean;
}

export function FreshnessBadge({ freshness, unblocked, onAnalyze, disabled }: Props) {
  const stale = freshness.status === "stale" || freshness.stale;
  // The engine also supplies a plain-text fallback for non-interactive views.
  const checked = stale ? freshness.checked.replace(/\.?\s*Run analysis\.?$/, "") : freshness.checked;
  return (
    <div className="card-facts">
      {(unblocked || freshness.unblocked !== "Unblocked: date unknown") &&
        <span className="unblocked">{freshness.unblocked}</span>}
      <span className={"check-age freshness-" + freshness.status}>
        <Icon name="clock" />{checked}
        {stale && <button type="button" onClick={onAnalyze} disabled={disabled}>Run analysis</button>}
      </span>
    </div>
  );
}
