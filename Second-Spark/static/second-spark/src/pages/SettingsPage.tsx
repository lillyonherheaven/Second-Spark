import { useEffect, useState } from "react";
import { useResolver } from "../hooks/useResolver";
import { DemoModePanel } from "../components/DemoModePanel";
import { ErrorRows } from "../components/ErrorRows";
import { SettingsForm } from "../components/SettingsForm";

interface Props { projectKey: string; onSaved: () => void; onArchive: () => void }

function Feedback({ projectKey }: { projectKey: string }) {
  const { data, error, run } = useResolver("getIdeas");
  useEffect(() => { void run({ projectKey, tab: "dismissed" }); }, [projectKey, run]);
  return <section className="settings-section">
    <h2>Feedback</h2>
    <p className="hint">Current dismissals for ideas you can view.</p>
    <ErrorRows rows={data?.errors} error={error} />
    {data && !data.errors.length && <ul className="feedback">
      {([["outdated", "Outdated"], ["duplicate", "Duplicate"], ["not_priority", "Not a priority"]] as const)
        .map(([reason, label]) => <li key={reason}>Dismissed as {label}: <b>
          {data.ideas.filter(item => item.dismissReason === reason).length}</b></li>)}
    </ul>}
  </section>;
}

export function SettingsPage({ projectKey, onSaved, onArchive }: Props) {
  const { data, error, run } = useResolver("getSettings");
  const [demo, setDemo] = useState<"seed" | "remove">();
  useEffect(() => { void run({ projectKey }); }, [projectKey, run]);
  const refresh = () => void run({ projectKey });
  return <div className="settings">
    <div className="page-heading">
      <div><p className="meta">{projectKey} · Second Spark</p><h1>Settings</h1></div>
    </div>
    <ErrorRows error={error} onRetry={refresh} />
    {!data && !error && <div role="status" className="sheet settings-loading">
      <span>Loading settings…</span><div /><div /><div />
    </div>}
    {data && <>
      <SettingsForm initial={data.settings} canEdit={data.canEdit} onSaved={onSaved} />
      <Feedback projectKey={projectKey} />
      {data.canEdit && <section className="settings-section">
        <h2>Demo data</h2>
        <p>The demo uses real Jira issues in {projectKey}. Save any changes to settings before starting.</p>
        <div className="form-actions">
          <button className="outline-button" onClick={() => setDemo("seed")}>
            {data.seedNext === "analyze" ? "Review demo data" : data.seedNext ? "Resume demo" : "Load demo data"}
          </button>
          <button className="text-button" onClick={() => setDemo("remove")}>Remove demo data</button>
        </div>
        {demo && <DemoModePanel config={data} mode={demo} onClose={() => { setDemo(undefined); refresh(); }}
          onSeeded={onArchive} />}
      </section>}
    </>}
  </div>;
}
