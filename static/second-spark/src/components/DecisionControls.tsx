import { useEffect, useRef, useState } from "react";
import type { DismissReason, IdeaId, Visibility } from "../../../../src/types/domain";
import { api, ResolverError } from "../bridge/invoke";
import { ErrorRows, useRetryAfter } from "./ErrorRows";
import { displayDate } from "./SourceChip";

const reasons = [
  ["outdated", "Outdated"], ["duplicate", "Duplicate"], ["not_priority", "Not a priority"],
] as const;

interface Props {
  ideaId: IdeaId;
  visibility: Visibility;
  until?: string;
  onChange: (visibility: Visibility, until?: string) => void;
}

export function DecisionControls({ ideaId, visibility, until, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const [reason, setReason] = useState<DismissReason>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ResolverError>();
  const [toast, setToast] = useState("");
  const wait = useRetryAfter(error);
  const disabled = busy || wait > 0;
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 8000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  async function decide(action: "dismiss" | "snooze" | "restore") {
    if (disabled) return;
    setBusy(true);
    setError(undefined);
    try {
      if (action === "dismiss" && reason) {
        const result = await api.dismissIdea({ ideaId, reason });
        dialog.current?.close();
        onChange(result.visibility);
        setToast("Idea dismissed");
      } else if (action === "snooze") {
        const result = await api.snoozeIdea({ ideaId, days: 30 });
        onChange("snoozed", result.snoozedUntil);
        setToast("Snoozed for 30 days");
      } else if (action === "restore") {
        await api.restoreIdea({ ideaId });
        onChange("visible");
        setToast("Idea restored");
      }
      requestAnimationFrame(() => actions.current?.querySelector("button")?.focus({ preventScroll: true }));
    } catch (cause) {
      setError(cause instanceof ResolverError ? cause : new ResolverError("UPSTREAM", "Could not save the decision."));
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div ref={actions} className="decision-actions">
      {visibility === "visible" ? <>
        <button className="text-button" disabled={disabled} onClick={() => void decide("snooze")}>Snooze 30 days</button>
        <button className="text-button" aria-haspopup="dialog" disabled={disabled}
          onClick={() => { setReason(undefined); setError(undefined); dialog.current?.showModal(); }}>Dismiss…</button>
      </> : <>
        <span>{visibility === "dismissed" ? "Dismissed" : until ? "Snoozed until " + displayDate(until) : "Snoozed"}</span>
        <button className="text-button" disabled={disabled} onClick={() => void decide("restore")}>Restore</button>
      </>}
    </div>
    {!dialog.current?.open && <ErrorRows error={error} />}
    <dialog className="demo-panel dismiss-panel" ref={dialog} aria-labelledby="dismiss-title"
      onCancel={event => { if (busy) event.preventDefault(); }} onClose={() => setError(undefined)}>
      <form onSubmit={e => { e.preventDefault(); void decide("dismiss"); }}>
        <h2 id="dismiss-title">Dismiss idea</h2>
        <fieldset disabled={busy}>
          <legend>Why are you dismissing this idea?</legend>
          {reasons.map(([value, label]) => <label key={value}>
            <input type="radio" name="reason" required value={value} checked={reason === value}
              onChange={() => setReason(value)} />{label}
          </label>)}
        </fieldset>
        <ErrorRows error={error} />
        <div className="form-actions">
          <button type="button" className="text-button" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
          <button className="primary" disabled={disabled || !reason}>Confirm</button>
        </div>
      </form>
    </dialog>
    <div className="archive-toast" role="status">{toast && <>{toast}
      {visibility !== "visible" && <button disabled={disabled} onClick={() => void decide("restore")}>Undo</button>}
    </>}</div>
  </>;
}
