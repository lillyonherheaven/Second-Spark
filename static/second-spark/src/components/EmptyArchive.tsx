import { useEffect, useState } from "react";
import { useResolver } from "../hooks/useResolver";
import { ArchiveIllustration } from "./IdeaFolioShell";
import { DemoModePanel } from "./DemoModePanel";
import { ErrorRows } from "./ErrorRows";

export function EmptyArchive({ projectKey, onSeeded }: { projectKey: string; onSeeded: () => void }) {
  const { data, error, run } = useResolver("getSettings");
  const [showDemo, setShowDemo] = useState(false);
  useEffect(() => { void run({ projectKey }); }, [projectKey, run]);
  return (
    <section className="empty-panel">
      <ArchiveIllustration />
      <h2>No dormant ideas found.</h2>
      <p>Run analysis to check {projectKey} for parked ideas and changes to their blockers.</p>
      {data?.canEdit === false && <p className="hint">A project administrator can load demo data to explore the archive.</p>}
      {data?.canEdit && <button className="outline-button" onClick={() => setShowDemo(true)}>Load demo data</button>}
      <ErrorRows error={error} onRetry={() => void run({ projectKey })} />
      {data?.canEdit && showDemo &&
        <DemoModePanel config={data} onClose={() => { setShowDemo(false); void run({ projectKey }); }} onSeeded={onSeeded} />}
    </section>
  );
}
