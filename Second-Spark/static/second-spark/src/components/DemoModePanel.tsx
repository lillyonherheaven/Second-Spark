import { useEffect, useRef, useState, type FormEvent } from "react";
import { SEED_STEPS, type SeedStep } from "../../../../src/types/domain";
import type { GetSettingsResponse } from "../../../../src/types/resolver-contracts";
import { useResolver } from "../hooks/useResolver";
import { ErrorRows, useRetryAfter } from "./ErrorRows";

const steps = [...SEED_STEPS, "analyze"] as const;
type Stage = SeedStep | "analyze";
const labels: Record<Stage, string> = {
  create: "Create ideas and blockers", park: "Park both ideas", unblock: "Resolve two blockers",
  current: "Add current work", analyze: "Run analysis",
};

interface Props {
  config: GetSettingsResponse;
  mode?: "seed" | "remove";
  onClose: () => void;
  onSeeded: () => void;
}

export function DemoModePanel(props: Props) {
  return props.config.canEdit ? <DemoDialog {...props} /> : null;
}

function DemoDialog({ config, mode = "seed", onClose, onSeeded }: Props) {
  const remove = mode === "remove";
  const { settings } = config;
  const { projectKey } = settings;
  const dialog = useRef<HTMLDialogElement>(null);
  const locked = useRef(false);
  const [confirmation, setConfirmation] = useState("");
  const [selected, setSelected] = useState("");
  const [step, setStep] = useState<Stage>(config.seedNext ?? "create");
  const [snippet, setSnippet] = useState(config.confluenceSnippet);
  const [copy, setCopy] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const types = useResolver("listIssueTypes");
  const save = useResolver("saveSettings");
  const seed = useResolver("seedDemo");
  const analysis = useResolver("runAnalysis");
  const clear = useResolver("clearDemo");
  const configured = save.data?.settings.followUp?.issueTypeId ?? settings.followUp?.issueTypeId;
  const needsType = !remove && step !== "analyze" && !configured;
  const error = types.error ?? save.error ?? seed.error ?? analysis.error ?? clear.error;
  const delay = useRetryAfter(error);
  const disabled = busy || done || !!delay || confirmation !== projectKey || (needsType && !selected);
  const listTypes = types.run;

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    if (needsType) void listTypes({ projectKey });
  }, [needsType, listTypes, projectKey]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || locked.current) return;
    locked.current = true;
    setBusy(true);
    const request = { projectKey, confirmProjectKey: confirmation };
    try {
      if (remove) {
        if (await clear.run(request)) setDone(true);
        return;
      }
      if (needsType) {
        const saved = await save.run({ settings: { ...settings, followUp: { ...settings.followUp, issueTypeId: selected } } });
        if (!saved) return;
      }
      let current = step;
      while (current !== "analyze") {
        const result = await seed.run({ ...request, step: current });
        if (!result) return;
        if (result.confluenceSnippet) setSnippet(result.confluenceSnippet);
        current = result.next;
        setStep(current);
      }
      if (await analysis.run({ projectKey })) setDone(true);
    } finally {
      setBusy(false);
      locked.current = false;
    }
  }

  function close() {
    if (locked.current) return;
    onClose();
    if (done && !remove) onSeeded();
  }

  return <dialog className="demo-panel seed-panel" ref={dialog} aria-labelledby="demo-title"
    onCancel={event => { event.preventDefault(); close(); }}>
    <h2 id="demo-title">{remove ? "Remove demo data" : "Load demo data"}</h2>
    {remove ? <p>This permanently deletes up to 20 real Jira issues in <strong>{projectKey}</strong> with
      the second-spark-demo label. This cannot be undone.</p> :
      <p>This demo uses seven real Jira issues in <strong>{projectKey}</strong>. Setup creates and links
        the issues, changes their statuses and runs analysis.</p>}
    {!remove && <ol className="seed-progress" aria-live="polite">
      {steps.map((key, index) => {
        const active = !done && key === step;
        return <li key={key} aria-current={active ? "step" : undefined}>
          <span>{labels[key]}</span>
          <b>{done || index < steps.indexOf(step) ? "Done" : !active ? "Waiting" :
            busy ? "Running…" : error ? "Stopped" : "Ready"}</b>
        </li>;
      })}
    </ol>}
    {!remove && snippet && <section className="snippet">
      <h3 className="meta">Confluence snippet</h3>
      <p>{snippet}</p>
      <button className="text-button" onClick={async () => {
        try { await navigator.clipboard.writeText(snippet); setCopy("Copied"); }
        catch { setCopy("Select the text above and copy it manually."); }
      }}>Copy</button> <span role="status">{copy}</span>
    </section>}
    <ErrorRows rows={analysis.data?.errors} />
    {analysis.data?.historyBanner && <p role="alert">{analysis.data.historyBanner}</p>}
    {done ? <>
      <p role="status">{remove ? "Demo issues deleted: " + clear.data?.deleted : "Analysis complete."}</p>
      <div className="form-actions"><button className="primary" onClick={close}>{remove ? "Close" : "View archive"}</button></div>
    </> : <form onSubmit={submit}>
      {needsType && <>
        <label htmlFor="demo-type">Follow-up issue type</label>
        <select id="demo-type" required value={selected} disabled={busy || types.pending}
          onChange={event => setSelected(event.target.value)}>
          <option value="">{types.pending ? "Loading issue types…" : "Choose an issue type"}</option>
          {types.data?.data.filter(t => t.id && !t.subtask).map(t => <option value={t.id} key={t.id}>{t.name}</option>)}
        </select>
        <p className="hint">This saves your issue type in project settings.</p>
      </>}
      <label htmlFor="demo-key">Type {projectKey} to confirm</label>
      <input id="demo-key" required autoComplete="off" disabled={busy} value={confirmation}
        onChange={event => setConfirmation(event.target.value)} />
      {error && <p className="field-error">{remove ? "Remove demo data" : labels[step]} · {error.code}</p>}
      <ErrorRows error={error} onRetry={types.error ? () => void listTypes({ projectKey }) : undefined} />
      <div className="form-actions">
        <button type="button" className="text-button" disabled={busy} onClick={close}>Cancel</button>
        <button className="primary" disabled={disabled}>{busy ? "Working…" : delay ? "Retry in " + delay + "s" :
          remove ? "Remove demo data" : error || step !== "create" ? "Resume · " + labels[step] :
            needsType ? "Save and create issues" : "Create demo issues"}</button>
      </div>
    </form>}
  </dialog>;
}
