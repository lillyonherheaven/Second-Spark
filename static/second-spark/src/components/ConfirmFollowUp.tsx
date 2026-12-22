import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Idea, RevivalProposal } from "../../../../src/types/domain";
import type { FollowUpErrorCode } from "../../../../src/types/resolver-contracts";
import { destination, issueSummary } from "../../../../src/engine/settings";
import type { ResolverError, Result } from "../bridge/invoke";
import { useResolver } from "../hooks/useResolver";
import { ErrorRows, useRetryAfter } from "./ErrorRows";
import { RecordLink } from "./EvidenceMargin";
import { RevivalStamp } from "./RevivalStamp";
import { useStamp } from "../motion/useStamp";

const messages: Record<FollowUpErrorCode, string> = {
  CONFIRMATION_REQUIRED: "Review the brief and confirm creation.",
  NOT_FOUND: "The proposal or a Jira record could not be found.",
  FORBIDDEN: "You need permission to create and link Jira issues.",
  EVIDENCE_CHANGED: "The evidence or draft changed. Run analysis and review the idea again.",
  IN_PROGRESS: "Another request is in progress. Wait before checking again.",
  ISSUE_TYPE_INVALID: "The issue type is unavailable. Choose another in Settings.",
  VALIDATION: "Jira could not accept these fields.",
  RATE_LIMITED: "Jira is limiting requests.",
  UNCERTAIN: "The issue may have been created. Retry will check first.",
  UPSTREAM: "Jira could not complete the request. Try again later.",
};

function WriteError({ error }: { error?: ResolverError }) {
  if (!error) return null;
  const message = Object.hasOwn(messages, error.code) ? messages[error.code as FollowUpErrorCode] : error.message;
  return <div role="alert" className="notice write-error">
    <strong>{message}</strong>
    {error.code === "VALIDATION" && !error.fieldErrors && <p>{error.message}</p>}
    {Object.entries(error.fieldErrors ?? {}).map(([field, text]) => <p key={field}>{field} · {text}</p>)}
    {error.retryAfterSeconds !== undefined && <p>Retry after {error.retryAfterSeconds} seconds.</p>}
  </div>;
}

interface Props {
  proposal: RevivalProposal;
  idea: Idea;
  onClose: () => void;
  onCreated: (result: Result<"createFollowUp">) => void;
  onUpdate: (proposal: RevivalProposal) => void;
  onSettings: () => void;
  onAnalyze: () => void;
}

export function ConfirmFollowUp({ proposal, idea, onClose, onCreated, onUpdate, onSettings, onAnalyze }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const locked = useRef(false);
  const settings = useResolver("getSettings");
  const types = useResolver("listIssueTypes");
  const create = useResolver("createFollowUp");
  const edit = useResolver("updateBriefNextStep");
  const wait = useRetryAfter(create.error ?? edit.error);
  const [assign, setAssign] = useState(false);
  const [editing, setEditing] = useState(false);
  const { brief } = proposal;
  const [text, setText] = useState(brief.proposedNextStep.text);
  const valid = !!text.trim() && [...text].length <= 500 && !/\p{Cc}/u.test(text);
  const recovery = proposal.state === "creation_uncertain" || proposal.state === "creating";
  const config = destination(idea.projectKey, settings.data?.settings);
  const projectKey = (recovery && proposal.creationProjectKey) || config.projectKey;
  const summary = issueSummary(proposal.title);
  const pending = create.pending || edit.pending;
  const blocked = !settings.data || (!config.issueTypeId && !recovery) || editing || pending || !!wait ||
    create.error?.code === "EVIDENCE_CHANGED" || create.error?.code === "ISSUE_TYPE_INVALID";
  const { run: load } = settings;
  const { run: list } = types;
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    void load({ projectKey: idea.projectKey }).then(result => {
      if (!result) return;
      const saved = result.settings;
      setAssign(!!idea.ownerAccountId && !!saved.followUp?.assignToOwner);
      void list({ projectKey: destination(idea.projectKey, saved).projectKey });
    });
  }, [idea.ownerAccountId, idea.projectKey, list, load]);

  async function saveText() {
    if (!valid || pending || wait) return;
    const result = await edit.run({ proposalId: proposal.id, text });
    if (result) {
      onUpdate({ ...proposal, brief: result.brief, briefHash: result.briefHash });
      setEditing(false);
    }
  }

  async function confirm() {
    if (locked.current || blocked) return;
    locked.current = true;
    const result = await create.run({ proposalId: proposal.id, confirm: true, assignToOwner: assign,
      reviewed: { ...config, projectKey, summary, briefHash: proposal.briefHash } });
    if (result) onCreated(result);
    else locked.current = false;
  }

  const type = types.data?.data.find(t => t.id === config.issueTypeId);
  const changes = [...brief.whatChanged, ...brief.confluenceContext];
  const configure = (settings.data && !config.issueTypeId && !recovery) || create.error?.code === "ISSUE_TYPE_INVALID";
  return <dialog className="demo-panel follow-up" ref={dialog} aria-labelledby="approve-title"
    onCancel={event => { event.preventDefault(); if (!pending) onClose(); }}>
    <h2 id="approve-title">Approve revival</h2>
    <div className="brief-body" tabIndex={0} role="region" aria-label="Jira issue preview">
      <h3 className="meta">Issue summary</h3>
      <strong>{summary}</strong>
      {settings.data ? <dl className="destination">
        <div><dt>Target project</dt><dd>{projectKey}</dd></div>
        <div><dt>Issue type</dt><dd>{type?.name || config.issueTypeId || "Not set"}</dd></div>
        <div><dt>Link type</dt><dd>{config.linkTypeName}</dd></div>
      </dl> : !settings.error && <p role="status">Loading Jira settings…</p>}
      <ErrorRows error={settings.error} />
      {types.error && <p className="hint">Issue type name unavailable. Showing the saved ID.</p>}
      <h3 className="meta">Problem</h3>
      <p>{brief.problem.text}</p>
      <h3 className="meta">Original blocker</h3>
      {brief.originalBlockers.length ? brief.originalBlockers.map((item, i) => <p key={i}>{item.text}</p>) : "None recorded."}
      <h3 className="meta">What changed</h3>
      {changes.length ? changes.map((item, i) => <p key={i}>{item.text}</p>) : "None recorded."}
      <h3 className="meta">Proposed next step</h3>
      {editing ? <>
        <textarea aria-label="Proposed next step" rows={5} value={text} disabled={pending}
          onChange={event => setText(event.target.value)} />
        <p className="hint">{[...text].length} / 500 characters. Use one line of plain text.</p>
        <ErrorRows error={edit.error} />
        <button className="text-button" disabled={!valid || pending || !!wait} onClick={saveText}>Save next step</button>{" "}
        <button className="text-button" disabled={pending} onClick={() => {
          setText(brief.proposedNextStep.text); setEditing(false);
        }}>Discard changes</button>
      </> : <>
        <p>{brief.proposedNextStep.text}</p>
        {proposal.state === "draft" && !create.error && <button className="text-button" disabled={pending}
          onClick={() => setEditing(true)}>Edit next step</button>}
      </>}
      <h3 className="meta">Source links</h3>
      {brief.sourceLinks.map((source, i) => <p key={i}>
        <RecordLink url={source.url}>{source.key ?? source.id} · {source.title} ↗</RecordLink>
      </p>)}
      <h3 className="meta">Evidence score</h3><p>{brief.scoreLine}</p>
      {!!brief.notVerified.length && <><h3 className="meta">Not verified</h3>
        {brief.notVerified.map((line, i) => <p key={i}>{line}</p>)}</>}
      {recovery && <p className="notice">{messages.UNCERTAIN}</p>}
    </div>
    <footer>
      <label className="check"><input type="checkbox" checked={assign}
        disabled={!idea.ownerAccountId || !settings.data || pending || recovery}
        onChange={event => setAssign(event.target.checked)} />
        Assign to idea owner{!idea.ownerAccountId && " (no owner recorded)"}</label>
      <WriteError error={create.error} />
      {configure && <p>Choose a valid issue type. <button className="text-button" onClick={onSettings}>Open Settings</button></p>}
      {create.error?.code === "EVIDENCE_CHANGED" && <button className="text-button" onClick={onAnalyze}>Run analysis</button>}
      <div className="form-actions">
        <button className="text-button" disabled={pending} onClick={onClose}>Cancel</button>
        <button className="primary" disabled={blocked} onClick={confirm}>
          {create.pending ? "Checking Jira…" : wait ? "Retry in " + wait + "s" :
            settings.data ? "Create follow-up in " + projectKey : "Create follow-up"}
        </button>
      </div>
    </footer>
  </dialog>;
}

export function FollowUpResult({ proposal, created }: { proposal: RevivalProposal; created?: Result<"createFollowUp"> }) {
  const stamp = useRef<HTMLSpanElement>(null);
  useStamp(stamp, created?.issueKey);
  const retry = useResolver("retryFollowUpLink");
  const delay = useRetryAfter(retry.error);
  const link = retry.data?.link ?? created?.link ?? proposal.linkStatus;
  const message = retry.data ? retry.data.linkError : created?.linkError;
  const key = created?.issueKey ?? proposal.createdJiraIssueKey;
  return <div className="follow-result" role="status">
    <span ref={stamp}><RevivalStamp stamp="ALREADY REVIVED" /></span>{" "}
    <RecordLink url={created?.issueUrl ?? "/browse/" + key}>{key} ↗</RecordLink>
    {link === "failed" && <p>Issue created. Link failed: {message || "Could not link the issues."}{" "}
      <button className="text-button" disabled={retry.pending || !!delay}
        onClick={() => void retry.run({ proposalId: proposal.id })}>Retry link</button></p>}
    {link === "skipped" && <p>{message || "Issue linking was skipped."}</p>}
    {retry.data && (link === "linked" || link === "already-linked") && <p>Issue linked.</p>}
    <WriteError error={retry.error} />
  </div>;
}
