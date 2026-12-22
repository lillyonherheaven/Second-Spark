import { useEffect, useState } from "react";
import type { IdeaId } from "../../../src/types/domain";
import type { IdeasTab } from "../../../src/types/resolver-contracts";
import { IdeaDetailPage } from "./pages/IdeaDetailPage";
import { SettingsPage } from "./pages/SettingsPage";
import { Toast } from "./components/Toast";
import { ArchivePage } from "./pages/ArchivePage";
import { getPageContext } from "./bridge/invoke";
import { useResolver } from "./hooks/useResolver";
import { ArchiveIllustration, Icon, IdeaFolioShell } from "./components/IdeaFolioShell";
import { LottieBadge } from "./components/LottieBadge";

type Route = { page: "archive" | "settings" } | { page: "detail"; ideaId: IdeaId };

function Loading({ label }: { label: string }) {
  return <div className="loading" role="status"><LottieBadge name="checking" pending label={label} /></div>;
}

const projectPattern = /^[A-Z][A-Z0-9_]{1,9}$/;
async function contextProject() {
  const context = await getPageContext();
  const global = "global" in context ? context.global : context.extension?.global;
  const fallback = global && typeof global === "object" && "defaultSourceProjectKey" in global
    ? global.defaultSourceProjectKey : undefined;
  const key: unknown = context.moduleKey === "second-spark-global-page"
    ? fallback : context.extension?.project?.key ?? fallback;
  return typeof key === "string" && projectPattern.test(key) ? key : "";
}

export function App() {
  const [route, setRoute] = useState<Route>({ page: "archive" });
  const [tab, setTab] = useState<IdeasTab>("worth");
  const [project, setProject] = useState<string>();
  const [offline, setOffline] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState(false);
  const settings = () => { setSaved(false); setRoute({ page: "settings" }); };
  const archive = () => setRoute({ page: "archive" });

  useEffect(() => {
    let mounted = true;
    contextProject().then(key => { if (mounted) setProject(key); })
      .catch(() => { if (mounted) setOffline(true); });
    return () => { mounted = false; };
  }, [attempt]);

  return (
    <IdeaFolioShell page={route.page} projectKey={project} onArchive={archive}
      onSettings={settings}>
      {saved && <Toast message="Settings saved" onDismiss={() => setSaved(false)} />}
      {offline || project === "" ?
        <section className="welcome">
          <ArchiveIllustration />
          <div>
            <p className="meta">Idea archive</p>
            <h1>{offline ? "Open Second Spark in Jira or Confluence" : "Choose a source project"}</h1>
            <p>{offline ? "The archive needs your Atlassian workspace to load project ideas and their history."
              : "Enter a Jira project key to browse its ideas in this session."}</p>
            {offline ? <button className="primary" onClick={() => {
              setOffline(false);
              setAttempt(n => n + 1);
            }}><Icon name="analyze" />Try again</button> :
              <form className="form-actions" onSubmit={event => {
                event.preventDefault();
                const key = String(new FormData(event.currentTarget).get("project")).trim().toUpperCase();
                if (projectPattern.test(key)) setProject(key);
              }}>
                <input name="project" placeholder="Project key" aria-label="Jira project key" required
                  pattern="[a-zA-Z][a-zA-Z0-9_]{1,9}" maxLength={10} />
                <button className="primary">Open archive<Icon name="arrow" /></button>
              </form>}
          </div>
        </section> :
        project === undefined ? <Loading label="Opening archive" /> :
        route.page === "settings" ? <SettingsPage projectKey={project} onSaved={() => { setSaved(true); archive(); }} onArchive={archive} /> :
        route.page === "detail" ? <IdeaDetailPage key={route.ideaId} ideaId={route.ideaId} back={archive} onSettings={settings} /> :
        <ArchivePage projectKey={project} tab={tab} onTab={setTab}
          onSelect={ideaId => setRoute({ page: "detail", ideaId })} />}
    </IdeaFolioShell>
  );
}

