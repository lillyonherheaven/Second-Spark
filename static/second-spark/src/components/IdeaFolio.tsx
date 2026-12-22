import type { DismissReason, IdeaListItem } from "../../../../src/types/domain";
import { displayDate } from "./SourceChip";
import { FreshnessBadge } from "./FreshnessBadge";
import { RevivalStamp } from "./RevivalStamp";
import { Icon } from "./IdeaFolioShell";

const reasons: Record<DismissReason, string> = {
  outdated: "Outdated", duplicate: "Duplicate", not_priority: "Not a priority",
};

interface Props {
  idea: IdeaListItem;
  onOpen: () => void;
  onAnalyze: () => void;
  onRestore: () => void;
  analysisDisabled: boolean;
  restoreDisabled: boolean;
  restoring: boolean;
}

export function ScoreScale({ value }: { value: number }) {
  const end = Math.min(100, Math.max(0, value));
  return (
    <span className="folio-score">
      <span className="meta">Spark score</span>
      <span className="score-value">{value}<span> / 100</span></span>
      <svg viewBox="-2 0 104 10" aria-hidden="true" fill="none" stroke="currentColor">
        <path d="M0 5H100" stroke="var(--color-line-strong)" />
        {Array.from({ length: 11 }, (_, i) =>
          <path key={i} stroke="var(--color-line-strong)" d={"M" + i * 10 + " 3v4"} />)}
        <path d={"M0 5H" + end} strokeWidth="1.5" />
        <path d={"M" + end + " 0v10"} strokeWidth="2" />
      </svg>
    </span>
  );
}

export function IdeaFolio({ idea, onOpen, onAnalyze, onRestore, analysisDisabled, restoreDisabled, restoring }: Props) {
  const dismissed = idea.visibility === "dismissed";
  const score = idea.stamp === "NEEDS A HUMAN REVIEW" ? undefined : idea.score;
  return (
    <article className="idea-card" data-archive-card aria-labelledby={"title-" + idea.id}>
      <div className="idea-card-copy">
        <div className="meta card-kicker">
          <span>{idea.jiraKey}</span>
          <RevivalStamp stamp={idea.stamp} />
          {idea.demo && <span className="demo-chip">DEMO DATA</span>}
          {idea.visibility === "snoozed" &&
            <span className="snooze-chip">Snoozed until {displayDate(idea.snoozedUntil)}</span>}
        </div>
        <h2 className="card-title">
          <button id={"title-" + idea.id} className="open-idea" type="button" onClick={onOpen}>
            {idea.title}
          </button>
        </h2>
        <p className="diff-summary">{idea.diffSummary}</p>
        <FreshnessBadge freshness={idea.freshness} unblocked={idea.score?.gates?.G2}
          onAnalyze={onAnalyze} disabled={analysisDisabled} />
      </div>
      {score && <ScoreScale value={score.value} />}
      <Icon name="arrow" />
      {dismissed && <footer className="dismissal">
        <span>Dismissed {displayDate(idea.dismissedAt)} · {idea.dismissReason ? reasons[idea.dismissReason] : "Reason unavailable"}</span>
        <button type="button" className="text-button" disabled={restoreDisabled} onClick={onRestore}
          aria-label={"Restore " + idea.jiraKey}>{restoring ? "Restoring…" : "Restore"}</button>
      </footer>}
    </article>
  );
}
