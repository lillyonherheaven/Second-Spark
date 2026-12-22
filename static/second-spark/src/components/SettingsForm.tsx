import { useEffect, useState } from "react";
import type { ProjectSettings } from "../../../../src/types/domain";
import type { IntegrationStatus } from "../../../../src/types/resolver-contracts";
import { destination, settingsErrors } from "../../../../src/engine/settings";
import { useResolver } from "../hooks/useResolver";
import { ErrorRows, useRetryAfter } from "./ErrorRows";

const status: Record<IntegrationStatus, string> = {
  ok: "Connected", no_scope: "Scope or permission missing", not_installed: "Installation required",
  unavailable: "Unavailable", rate_limited: "Rate limited",
};

interface Props { initial: ProjectSettings; canEdit: boolean; onSaved: () => void }

export function SettingsForm({ initial, canEdit, onSaved }: Props) {
  const original = destination(initial.projectKey, initial);
  const [project, setProject] = useState(original.projectKey);
  const [issue, setIssue] = useState(original.issueTypeId);
  const [link, setLink] = useState(original.linkTypeName);
  const [assign, setAssign] = useState(initial.followUp?.assignToOwner ?? false);
  const [days, setDays] = useState(String(initial.dormantDays));
  const [marked, setMarked] = useState(initial.includeMarkedIdeas ?? true);
  const [space, setSpace] = useState(initial.confluenceSpaceId ?? initial.confluenceSpaceKey ?? "");
  const [tested, setTested] = useState(false);
  const [changed, setChanged] = useState(false);
  const projects = useResolver("listProjects");
  const types = useResolver("listIssueTypes");
  const links = useResolver("listLinkTypes");
  const health = useResolver("healthCheck");
  const spaces = useResolver("listSpaces");
  const save = useResolver("saveSettings");
  const delay = useRetryAfter(save.error);
  const { run: loadProjects } = projects;
  const { run: loadTypes } = types;
  const { run: loadLinks } = links;
  const { run: check } = health;
  const { run: loadSpaces } = spaces;
  const [typesFor, setTypesFor] = useState("");
  const known = projects.data?.data.some(p => p.key === project);
  useEffect(() => {
    void loadProjects({});
    void loadLinks({});
    void check({});
  }, [loadProjects, loadLinks, check]);
  useEffect(() => {
    if (!known) return;
    void loadTypes({ projectKey: project }).then(result => { if (result) setTypesFor(project); });
  }, [project, known, loadTypes]);
  const wiki = health.data?.confluence;
  useEffect(() => {
    if (wiki === "ok") void loadSpaces({});
  }, [wiki, loadSpaces]);
  const options = typesFor === project && !types.pending && !types.error
    ? types.data?.data.filter(t => t.id && !t.subtask) ?? [] : [];
  const symmetric = links.data?.data.filter(t => t.name && t.inward && t.inward === t.outward) ?? [];
  const available = spaces.data?.data.filter(s => s.id) ?? [];
  const spaceEnabled = wiki === "ok" && !!spaces.data && !spaces.error;
  const selected = available.find(s => s.id === space || s.key === space);
  const settings: ProjectSettings = {
    projectKey: initial.projectKey, dormantDays: Number(days), includeMarkedIdeas: marked,
    followUp: { targetProjectKey: project, issueTypeId: issue, assignToOwner: assign,
      ...(symmetric.length > 0 && { linkTypeName: link }) },
  };
  if (space) {
    if (selected?.id || space === initial.confluenceSpaceId) settings.confluenceSpaceId = selected?.id ?? space;
    else settings.confluenceSpaceKey = space;
  }

  const errors = settingsErrors(settings);
  if (projects.data && !known) errors.targetProjectKey = "Select an available Jira project by key.";
  if (known && typesFor === project && !types.pending && !options.some(t => t.id === issue)) {
    errors.issueTypeId = "Choose an issue type available in " + project + ".";
  }
  if (symmetric.length && !symmetric.some(t => t.name === link)) errors.linkTypeName = "Choose a symmetric link type.";
  const dirty = project !== original.projectKey || issue !== original.issueTypeId || link !== original.linkTypeName ||
    days !== String(initial.dormantDays) || assign !== !!initial.followUp?.assignToOwner ||
    marked !== (initial.includeMarkedIdeas ?? true) || space !== (initial.confluenceSpaceId ?? initial.confluenceSpaceKey ?? "");
  const disabled = !canEdit || !dirty || !known || !links.data || typesFor !== project || !options.length ||
    !!Object.keys(errors).length || save.pending || !!delay;
  const field = (key: string) => {
    const message = !changed && save.error?.fieldErrors?.[key] || errors[key];
    return canEdit && message && <p className="field-error" role="alert">{message}</p>;
  };

  return <form className="sheet settings-form" onChange={() => setChanged(true)} onSubmit={async event => {
    event.preventDefault();
    if (disabled) return;
    setChanged(false);
    if (await save.run({ settings })) onSaved();
  }}>
    {!canEdit && <p className="notice">Read only. A project administrator can change these settings.</p>}
    <fieldset disabled={!canEdit || save.pending}>
      <h2>Jira follow-ups</h2>
      <label htmlFor="source-project">Source project</label>
      <input id="source-project" readOnly value={initial.projectKey} />
      <label htmlFor="target-project">Follow-up project</label>
      <input id="target-project" list="target-options" autoComplete="off" required value={project}
        onChange={event => {
          const key = event.target.value.toUpperCase();
          setProject(key);
          setIssue(key === original.projectKey ? original.issueTypeId : "");
        }} />
      <datalist id="target-options">{projects.data?.data.map(p => p.key &&
        <option key={p.key} value={p.key}>{p.name}</option>)}</datalist>
      <ErrorRows error={projects.error} />
      {field("targetProjectKey")}
      <label htmlFor="issue-type">Issue type</label>
      <select id="issue-type" required value={issue} disabled={!known || types.pending || !options.length}
        onChange={event => setIssue(event.target.value)}>
        <option value="">{types.pending ? "Loading issue types…" : "Choose an issue type"}</option>
        {issue && !options.some(t => t.id === issue) && <option value={issue}>{issue}</option>}
        {options.map(t => <option key={t.id} value={t.id}>{t.name ?? t.id}</option>)}
      </select>
      <ErrorRows error={types.error} />
      {field("issueTypeId")}
      <label htmlFor="link-type">Link type</label>
      <select id="link-type" disabled={!symmetric.length} value={link} onChange={event => setLink(event.target.value)}>
        {!symmetric.some(t => t.name === link) && <option value={link}>{symmetric.length ? "Choose a link type" : "None available"}</option>}
        {symmetric.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
      </select>
      <ErrorRows error={links.error} />
      {links.data && !symmetric.length && <p className="notice">No symmetric link type is available. Jira will skip linking.</p>}
      {field("linkTypeName")}
      <label className="check"><input type="checkbox" checked={assign} onChange={e => setAssign(e.target.checked)} />
        Assign to idea owner by default</label>
      <hr />
      <h2>Archive analysis</h2>
      <label htmlFor="space">Confluence space</label>
      <select id="space" value={selected?.id ?? space} disabled={!spaceEnabled} onChange={e => setSpace(e.target.value)}>
        <option value="">None (Jira-only mode)</option>
        {space && !selected && <option value={space}>Saved space · {space}</option>}
        {available.map(s => <option key={s.id} value={s.id}>{s.name || s.key || s.id}</option>)}
      </select>
      {wiki && wiki !== "ok" && <p className="hint">Confluence · {status[wiki]}. The space picker is disabled.</p>}
      <ErrorRows error={spaces.error} />
      {field("confluenceSpaceId")}
      <label className="check"><input type="checkbox" checked={marked} onChange={e => setMarked(e.target.checked)} />
        Include marked ideas</label>
      <label htmlFor="days">Dormancy days</label>
      <input id="days" type="number" min="30" max="720" step="1" required value={days} onChange={e => setDays(e.target.value)} />
      {field("dormantDays")}
      <p className="hint">Choose 30–720 days. Unmarked ideas still require at least 90 days without activity.</p>
    </fieldset>
    <button className="text-button" type="button" disabled={health.pending}
      onClick={() => { setTested(true); void check({}); }}>Test connection</button>
    <ErrorRows error={health.error} />
    {tested && <div role="status">{health.pending ? "Testing connections…" : health.data && <>
      <p>Jira · {status[health.data.jira]}</p><p>Confluence · {status[health.data.confluence]}</p>
    </>}</div>}
    {!changed && <ErrorRows error={save.error} />}
    {canEdit && <div className="form-actions">
      <button className="primary" disabled={disabled}>{save.pending ? "Saving…" : delay ? "Retry in " + delay + "s" : "Save settings"}</button>
      {dirty && <span role="status">Unsaved changes</span>}
    </div>}
  </form>;
}
