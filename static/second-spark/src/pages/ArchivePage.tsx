import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { IdeaId, IdeaListItem } from "../../../../src/types/domain";
import type { IdeasTab } from "../../../../src/types/resolver-contracts";
import { useResolver } from "../hooks/useResolver";
import { useReveal } from "../motion/useReveal";
import { Icon } from "../components/IdeaFolioShell";
import { IdeaFolio } from "../components/IdeaFolio";
import { ErrorRows, useRetryAfter } from "../components/ErrorRows";
import { EmptyArchive } from "../components/EmptyArchive";
import { LottieBadge } from "../components/LottieBadge";

const labels = {
  worth: "Worth reopening", human: "Needs a human", all: "All dormant", dismissed: "Dismissed",
} satisfies Record<IdeasTab, string>;
const tabs = Object.keys(labels) as IdeasTab[];
const lastScan = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

interface ArchiveProps {
  projectKey: string;
  tab: IdeasTab;
  onTab: (tab: IdeasTab) => void;
  onSelect: (id: IdeaId) => void;
}

export function ArchivePage({ projectKey, tab, onTab, onSelect }: ArchiveProps) {
  const { data, pending, error, run } = useResolver("getIdeas");
  const analysis = useResolver("runAnalysis");
  const restore = useResolver("restoreIdea");
  const [loadedTab, setLoadedTab] = useState<IdeasTab>();
  const [revision, setRevision] = useState(0);
  const [restoring, setRestoring] = useState<IdeaId>();
  const [toast, setToast] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const tablist = useRef<HTMLDivElement>(null);
  const id = useId();
  const refresh = () => setRevision(n => n + 1);

  useEffect(() => {
    void run({ projectKey, tab }).then(result => { if (result) setLoadedTab(tab); });
  }, [projectKey, tab, run, revision]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loaded = loadedTab === tab && !error && !pending ? data : undefined;
  const ideas = loaded?.ideas.filter(item => tab === "all" || item.visibility !== "snoozed") ?? [];
  useReveal(list, "archive", tab, ideas.length > 0);

  const report = analysis.error || analysis.pending ? undefined : analysis.data;
  const scanDelay = useRetryAfter(analysis.error, report?.errors);
  const restoreDelay = useRetryAfter(restore.error);
  const busy = analysis.pending || restore.pending || pending;
  const hasFailures = !!(analysis.error || report?.errors.length || loaded?.errors.length);
  const noIdeas = (loaded?.totalCount ?? loaded?.snoozedCount ?? 0) === 0;
  const timestamp = data?.lastScanAt && Date.parse(data.lastScanAt);

  async function analyze() {
    if (busy || scanDelay) return;
    if (await analysis.run({ projectKey })) refresh();
  }

  async function restoreIdea(idea: IdeaListItem) {
    if (busy || restoreDelay) return;
    setRestoring(idea.id);
    const result = await restore.run({ ideaId: idea.id });
    setRestoring(undefined);
    if (!result) return;
    setToast(idea.jiraKey + " restored to All dormant.");
    tablist.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
    refresh();
  }

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1
      : event.key === "ArrowRight" ? (index + 1) % tabs.length
      : event.key === "ArrowLeft" ? (index + tabs.length - 1) % tabs.length : undefined;
    if (next === undefined) return;
    event.preventDefault();
    tablist.current?.querySelectorAll("button")[next].focus();
    onTab(tabs[next]);
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Idea archive</h1>
          <p>Revisit parked ideas when the work around them changes.</p>
        </div>
        <button className="primary" type="button" onClick={analyze} disabled={busy || scanDelay > 0}>
          <Icon name="analyze" />
          {analysis.pending ? "Analyzing…" : scanDelay ? "Retry in " + scanDelay + "s" : "Run analysis"}
        </button>
      </div>
      <div className="filter-row">
        <div className="filters" role="tablist" aria-label="Archive views" ref={tablist}>
          {tabs.map((key, index) =>
            <button type="button" role="tab" key={key} id={id + "-" + key} aria-selected={tab === key}
              tabIndex={tab === key ? 0 : -1} aria-controls={id + "-panel-" + key}
              onKeyDown={event => move(event, index)} onClick={() => onTab(key)}>{labels[key]}</button>)}
        </div>
        {typeof timestamp === "number" && Number.isFinite(timestamp) && <span className="last-check">
          <Icon name="clock" /><time dateTime={data?.lastScanAt}>Last scan {lastScan.format(timestamp)}</time>
        </span>}
      </div>
      {analysis.pending && <div className="loading" role="status">
        <LottieBadge name="checking" pending label="Checking project activity" />
      </div>}
      <ErrorRows rows={report?.errors} error={analysis.error} />
      {report?.historyBanner && <ErrorRows rows={[report.historyBanner]} />}
      {tabs.map(key => (
        <section key={key} role="tabpanel" hidden={key !== tab} tabIndex={0} id={id + "-panel-" + key}
          aria-labelledby={id + "-" + key} aria-busy={key === tab && pending}>
          {tab === key && <>
            <ErrorRows rows={loaded?.errors} error={error} onRetry={refresh} />
            {key === "dismissed" && <ErrorRows error={restore.error} />}
            {!loaded && !error && !analysis.pending && <div className="loading" role="status">
              <LottieBadge name="checking" pending label="Loading ideas" />
            </div>}
            <div className="archive-list" ref={list}>
              {ideas.map(idea => <IdeaFolio key={idea.id} idea={idea} onOpen={() => onSelect(idea.id)}
                onAnalyze={analyze} onRestore={() => restoreIdea(idea)}
                analysisDisabled={busy || scanDelay > 0} restoreDisabled={busy || restoreDelay > 0}
                restoring={restoring === idea.id} />)}
            </div>
            {loaded && !ideas.length && !analysis.pending && !hasFailures && (
              noIdeas && (tab === "worth" || tab === "all")
                ? <EmptyArchive projectKey={projectKey} onSeeded={refresh} />
                : <div className="empty-panel">
                    <LottieBadge name="empty-archive" label="No matching ideas" />
                    <h2>{tab === "dismissed" ? "No dismissed ideas." : "Nothing in this view yet."}</h2>
                    {tab !== "all" && <button type="button" className="text-button" onClick={() => onTab("all")}>
                      View all dormant ideas <Icon name="arrow" />
                    </button>}
                  </div>
            )}
          </>}
        </section>
      ))}
      <div role="status" className="archive-toast">{toast}</div>
    </>
  );
}
