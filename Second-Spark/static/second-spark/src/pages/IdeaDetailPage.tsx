import { useEffect, useRef, useState } from "react";
import type { IdeaId, RevivalProposal, Visibility } from "../../../../src/types/domain";
import type { Result } from "../bridge/invoke";
import { needsHumanReview } from "../../../../src/engine/explanations";
import { useResolver } from "../hooks/useResolver";
import { ConfirmFollowUp, FollowUpResult } from "../components/ConfirmFollowUp";
import { DecisionControls } from "../components/DecisionControls";
import { DiffCard } from "../components/DiffCard";
import { ErrorRows, useRetryAfter } from "../components/ErrorRows";
import { EvidenceMargin, RecordLink } from "../components/EvidenceMargin";
import { Icon } from "../components/IdeaFolioShell";
import { LottieBadge } from "../components/LottieBadge";
import { displayDate } from "../components/SourceChip";
import { SparkScoreMark } from "../components/SparkScoreMark";
import { ThenNowTimeline } from "../components/ThenNowTimeline";
import { ThreadMap } from "../components/ThreadMap";

export function IdeaDetailPage({ ideaId, back, onSettings }: { ideaId: IdeaId; back: () => void; onSettings: () => void }) {
  const { data, error, run } = useResolver("getIdeaDetail");
  const draft = useResolver("createProposal");
  const wait = useRetryAfter(draft.error);
  const [confirming, setConfirming] = useState(false);
  const [created, setCreated] = useState<Result<"createFollowUp">>();
  const [decision, setDecision] = useState<{ visibility: Visibility; until?: string }>();
  const [reviewed, setReviewed] = useState<RevivalProposal>();
  const analysis = useResolver("runAnalysis");
  const delay = useRetryAfter(analysis.error);
  const opener = useRef<HTMLButtonElement>(null);
  useEffect(() => { void run({ ideaId }); }, [ideaId, run]);

  const navigation = <button className="text-button back" onClick={back}><Icon name="back" />Back to archive</button>;
  if (!data) return <>{navigation}{error ? <ErrorRows error={error} onRetry={() => void run({ ideaId })} /> :
    <div className="loading" role="status"><LottieBadge name="checking" pending label="Loading idea" /></div>}</>;

  const { idea, diff, evidence, breakdown } = data;
  const score = idea.evaluation?.score;
  const visibility = decision?.visibility ?? data.visibility ?? data.decision?.visibility ?? "visible";
  const proposal = reviewed ?? data.proposal;
  const issueKey = created?.issueKey ?? proposal?.createdJiraIssueKey;
  const next = proposal?.stale ? undefined : proposal?.brief.proposedNextStep.text ?? data.suggestedNextStep;
  const stale = proposal?.stale && !(Date.parse(idea.evaluation?.evaluatedAt ?? "") > Date.parse(proposal.updatedAt));
  const eligible = score?.pass && visibility === "visible" && !issueKey && !stale && diff.historyReadable !== false;

  async function review() {
    const saved = await draft.run({ ideaId });
    if (saved) setReviewed(saved);
    if (saved && saved.state !== "created" && !saved.stale) setConfirming(true);
  }

  async function analyze() {
    if (!data || delay || analysis.pending) return;
    setConfirming(false);
    if (await analysis.run({ projectKey: data.idea.projectKey })) {
      setReviewed(undefined);
      setDecision(undefined);
      await run({ ideaId });
    }
  }

  return <article className="detail">
    {navigation}
    <header className="detail-heading">
      <div>
        <div className="meta card-kicker">
          <RecordLink url={idea.url}>{idea.jiraKey} ↗</RecordLink>
          {idea.shelvedAt && <span>Parked {displayDate(idea.shelvedAt)}</span>}
          {idea.demo && <span className="demo-chip">Demo data</span>}
        </div>
        <h1>{idea.title}</h1>
      </div>
      {!needsHumanReview(idea) && <SparkScoreMark value={score?.value ?? breakdown?.value}
        breakdown={breakdown} version={score?.formulaVersion} />}
    </header>
    {diff.historyReadable === false && <p className="notice" role="alert">
      History could not be read. Original state is unverified.
    </p>}
    <div className="detail-actions">
      {eligible && <button className="primary" aria-haspopup="dialog" ref={opener}
        disabled={analysis.pending || draft.pending || !!wait} onClick={() => void review()}>
        {draft.pending ? "Loading draft…" : proposal && !proposal.stale ? "Approve revival" : "Draft revival"} <Icon name="arrow" />
      </button>}
      {stale && <button className="text-button" disabled={!!delay || analysis.pending}
        onClick={analyze}>Evidence changed. Run analysis</button>}
      {issueKey && proposal && <FollowUpResult created={created} proposal={proposal} />}
      <DecisionControls ideaId={ideaId} visibility={visibility} until={decision?.until ?? data.decision?.snoozedUntil}
        onChange={(visibility, until) => setDecision({ visibility, until })} />
    </div>
    <ErrorRows error={draft.error} />
    {analysis.pending && <p role="status">Running analysis…</p>}
    <ErrorRows error={analysis.error} rows={analysis.data?.errors} />
    <ErrorRows error={error} />
    {confirming && proposal && <ConfirmFollowUp proposal={proposal} idea={idea}
      onUpdate={setReviewed} onSettings={onSettings} onAnalyze={analyze}
      onClose={() => { setConfirming(false); requestAnimationFrame(() => opener.current?.focus()); }}
      onCreated={result => { setCreated(result); setConfirming(false); }} />}
    <div className="detail-body">
      <div>
        <section className="original">
          <h2>Original idea</h2>
          {idea.problem && <p><strong>Problem</strong> {idea.problem}</p>}
          {idea.proposedSolution && <p><strong>Proposed solution</strong> {idea.proposedSolution}</p>}
          {idea.rejectionNote && <p><strong>Decision</strong> {idea.rejectionNote}</p>}
        </section>
        <DiffCard idea={idea} diff={diff} />
        {next && <section className="next-step"><h2>Suggested next step</h2><p>{next}</p></section>}
        <ThenNowTimeline idea={idea} />
      </div>
      <aside>
        <ThreadMap idea={idea} />
        <EvidenceMargin idea={idea} evidence={evidence} />
      </aside>
    </div>
  </article>;
}
