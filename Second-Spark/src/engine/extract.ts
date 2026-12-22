import type { AdfNode, JiraIssue } from "../types/jira";
import { LIMITS, type Blocker, type Idea, type SourceRef } from "../types/domain";
import { bodyLimit, descriptionLimit, sectionLabels, type Role } from "./extract.config";

export interface Block {
  type: "heading" | "paragraph";
  text: string;
  bold: boolean;
}

// Avoid leaving a dangling high surrogate at a UTF-16 length boundary.
function clip(text: string, limit: number) {
  return text.slice(0, limit).replace(/[\uD800-\uDBFF]$/, "");
}

export function adfToBlocks(description?: AdfNode | string | null): Block[] {
  if (!description) return [];
  if (typeof description === "string") {
    return clip(description, descriptionLimit).split(/\r?\n/).map(line => line.trim())
      .filter(Boolean).map(text => ({ type: "paragraph", text, bold: false }));
  }
  const blocks: Block[] = [];
  let remaining = descriptionLimit;
  let parts: string[] = [];
  let bold = true;
  function append(text: string, strong = false) {
    const piece = clip(text, remaining);
    remaining = Math.max(0, remaining - text.length);
    parts.push(piece);
    if (piece.trim() && !strong) bold = false;
  }
  function flush(type: Block["type"] = "paragraph") {
    const text = parts.join("").trim();
    if (text && !(parts[0] === "- " && text === "-")) blocks.push({ type, text, bold });
    parts = [];
    bold = true;
  }
  function walk(node: AdfNode, flat = false, list = false) {
    const kind = node.type;
    const group = !flat && (kind === "heading" || kind === "paragraph" ||
      kind === "codeBlock" || kind === "table" || kind === "listItem");
    if (group) {
      flush();
    }
    if (list && !flat && parts.length === 0 && (kind === "paragraph" || node.text)) append("- ");
    const flatten = flat || kind === "table" || kind === "codeBlock";
    if (kind === "hardBreak") append("\n");
    else if (kind === "mention") {
      const name = node.attrs?.text ?? node.attrs?.id ?? "";
      append("@" + String(name).replace(/^@/, ""));
    } else if (kind === "inlineCard") append(String(node.attrs?.url ?? ""));
    else if (node.text) append(node.text, node.marks?.some(mark => mark.type === "strong"));
    for (const child of node.content ?? []) {
      if (!remaining) break;
      walk(child, flatten, list || kind === "listItem");
    }
    if (flat && kind === "paragraph") append(" ");
    if (group) flush(kind === "heading" ? "heading" : "paragraph");
  }
  walk(description);
  flush();
  return blocks;
}

const roles = new Map<string, Role>();
for (const role of Object.keys(sectionLabels) as Role[]) {
  for (const label of sectionLabels[role]) roles.set(label, role);
}
const inline = new RegExp("^(" + [...roles.keys()].join("|") + ")\\s*[:–-]\\s+(.+)$", "is");

function body(lines: string[]) {
  const text = lines.join("\n").trim();
  if (text.length <= bodyLimit) return text;
  for (let i = bodyLimit - 1; i >= 0; i--) {
    if (".!?".includes(text[i]) && /\s/.test(text[i + 1])) return text.slice(0, i + 1);
  }
  return clip(text, bodyLimit - 1).trimEnd() + "…";
}

function sections(blocks: Block[]) {
  const lines: Record<Role, string[]> = { problem: [], solution: [], blockers: [], rejection: [] };
  const paragraphs: string[] = [];
  let active: Role | undefined;
  for (const block of blocks) {
    // Jira users often separate inline labels with Shift+Enter in one paragraph.
    const rows = block.type === "paragraph"
      ? block.text.split(/\r?\n(?=[ \t]*[a-zA-Z][a-zA-Z ]{0,39}[:–-](?:\s|$))/)
      : [block.text];
    for (const row of rows) {
      const text = row.replace(/\s+/g, " ").trim();
      if (!text) continue;
      collect(block, text);
    }
  }
  return { lines, paragraphs };

  function collect(block: Block, text: string) {
    const match = inline.exec(text);
    if (match || block.type === "heading" || (text.length <= 40 && (block.bold || text.endsWith(":")))) {
      active = roles.get((match?.[1] ?? text).replace(/:$/, "").trim().toLowerCase());
      if (!match) return;
    }
    const line = match?.[2] ?? text;
    if (active) lines[active].push(line);
    if (block.type === "paragraph" || match) paragraphs.push(line);
  }
}

function componentNames(issue: JiraIssue) {
  return (issue.fields?.components ?? []).flatMap(c => c.name ? [c.name.toLowerCase()] : []);
}

function reference(issue: JiraIssue, key: string, base: string): SourceRef {
  return {
    product: "jira", key, id: issue.id ?? key, title: clip(issue.fields?.summary ?? "", 200) || key,
    url: base + "/browse/" + key,
  };
}

function discover(issue: JiraIssue, lines: string[], base: string) {
  const seen = new Set([issue.key]);
  const blockers: Blocker[] = [];
  let droppedBlockerCount = 0;
  function add(target: JiraIssue, linkType?: string) {
    const key = target.key;
    if (!key || seen.has(key)) return;
    seen.add(key);
    if (blockers.length >= LIMITS.blockers) {
      droppedBlockerCount++;
      return;
    }
    const status = target.fields?.status;
    const category = status?.statusCategory?.key;
    const statusCategory = category === "done" || category === "new" || category === "indeterminate"
      ? category : "unknown";
    blockers.push({
      key, ref: reference(target, key, base),
      discovery: linkType ? "issue-link" : "description-section",
      ...(linkType && { linkType }),
      ...(status?.name && { statusName: status.name }),
      statusCategory,
      nowState: statusCategory === "done" ? "resolved" : statusCategory === "unknown" ? "unknown" : "unresolved",
      thenState: "unknown", thenProvenance: "unknown",
      components: componentNames(target), labels: target.fields?.labels?.slice() ?? [],
    });
  }
  for (const link of issue.fields?.issuelinks ?? []) {
    if (link.inwardIssue && /blocked by/i.test(link.type?.inward ?? "")) {
      add(link.inwardIssue, link.type?.name || link.type?.inward);
    }
  }
  for (const line of lines) {
    for (const key of line.match(/\b[A-Z][A-Z0-9_]{1,9}-\d+\b/g) ?? []) add({ key });
  }
  return { blockers, droppedBlockerCount };
}

export type ExtractedIdea = Omit<Idea, "evaluation" | "createdAt" | "updatedAt" | "lastActivityAt"> &
  Partial<Pick<Idea, "createdAt" | "updatedAt" | "lastActivityAt">> &
  { droppedBlockerCount: number };

// Strip droppedBlockerCount and supply missing timestamps before persistence.
export function extract(issue: JiraIssue, _nowIgnored?: unknown): ExtractedIdea {
  const fields = issue.fields ?? {};
  const blocks = adfToBlocks(fields.description);
  const { lines, paragraphs } = sections(blocks);
  const summary = fields.summary?.trim() ?? "";
  const key = issue.key ?? "";
  const projectKey = fields.project?.key ?? key.split("-")[0];
  const base = issue.self?.split("/rest/")[0] ?? "";
  const ref = reference(issue, key, base);
  if (fields.created) ref.createdAt = fields.created;
  if (fields.updated) ref.updatedAt = fields.updated;
  const labels = (fields.labels ?? []).map(label => label.toLowerCase());
  const components = componentNames(issue);
  const rejectionNote = body(lines.rejection);
  return {
    schemaVersion: 3, id: `idea-${issue.id ?? key}`, jiraKey: key, projectKey,
    url: ref.url, sourceRefs: [ref], title: clip(summary, 200),
    extractionMethod: !blocks.length ? "summary-only"
      : lines.problem.length && lines.solution.length ? "section" : "heuristic",
    problem: body(lines.problem) || body([paragraphs[0] ?? summary]),
    proposedSolution: !blocks.length ? "" : body(lines.solution) || body([paragraphs[1] ?? summary]),
    tags: labels.filter(label => !label.startsWith("second-spark-")).sort(),
    components, domain: components[0] ?? projectKey.toLowerCase(),
    status: "dormant", dormancy: labels.includes("second-spark-dormant") ? "marked" : "natural",
    ...(labels.includes("second-spark-demo") && { demo: true }),
    ...(labels.includes("second-spark-rejected") && { rejected: true }),
    ...(fields.assignee?.accountId && { ownerAccountId: fields.assignee.accountId }),
    ...(fields.creator?.accountId && { authorAccountId: fields.creator.accountId }),
    ...(fields.resolution?.name && { resolutionName: fields.resolution.name }),
    ...(rejectionNote && { rejectionNote }),
    ...(fields.created && { createdAt: fields.created }),
    ...(fields.updated && { updatedAt: fields.updated, lastActivityAt: fields.updated }),
    ...(fields.resolutiondate && { shelvedAt: fields.resolutiondate }),
    shelvedAtSource: fields.resolutiondate ? "resolutiondate" : "unknown",
    ...discover(issue, lines.blockers, base),
  };
}
