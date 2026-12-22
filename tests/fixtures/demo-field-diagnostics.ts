import type { Blocker, Idea, RelatedWork, Signal, SourceRef } from "../../src/types/domain";
import type { JiraIssue } from "../../src/types/jira";
import { extract } from "../../src/engine/extract";
import { buildSignals, type PageEvidence } from "../../src/engine/signals";
import { sparkScore, type Input } from "../../src/engine/spark-score";
import { classifyBlocker } from "../../src/engine/then-now";

export const NOW = Date.parse("2026-12-20T12:00:00Z");
const shelvedAt = "2026-12-15T09:00:00Z";
const site = "https://second-spark.example.org";
const issue: JiraIssue = {
  id: "1", key: "DEMO-1", self: site + "/rest/api/3/issue/1",
  fields: {
    summary: "Offline field diagnostics",
    description: "Problem: Technicians lose diagnostic results offline.\nSolution: Save results locally and sync on reconnect.",
    status: { name: "Done", statusCategory: { key: "done" } },
    resolution: { name: "Won't Do" }, resolutiondate: shelvedAt,
    assignee: { accountId: "demo-owner" }, project: { key: "DEMO" },
    labels: ["second-spark-dormant", "second-spark-demo", "offline", "diagnostics"],
    components: [{ name: "field-app" }],
  },
};
const { droppedBlockerCount, ...fields } = extract(issue);

function jira(n: number, title: string): SourceRef {
  const key = "DEMO-" + n;
  return { product: "jira", key, id: String(n), title, url: site + "/browse/" + key };
}

function resolved(n: number, title: string, label: string, resolvedAt: string): Blocker {
  const { nowState, thenAt, thenState, thenProvenance } =
    classifyBlocker({ statusCategory: "done", shelvedAt, resolvedAt });
  return {
    key: "DEMO-" + n, ref: jira(n, title), discovery: "issue-link",
    statusCategory: "done", statusName: "Done", components: ["field-app"], labels: [label],
    resolvedAt, nowState, thenAt, thenState, thenProvenance,
  };
}

const sync = resolved(2, "Offline sync", "offline", "2026-12-18T10:00:00Z");
const capture = resolved(3, "Diagnostic capture", "diagnostics", "2026-12-19T09:00:00Z");
const idea: Idea = {
  ...fields, blockers: [sync, capture], createdAt: "2026-12-01T12:00:00Z",
  updatedAt: shelvedAt, lastActivityAt: shelvedAt,
};
const work: RelatedWork = {
  ref: { ...jira(4, "Mobile diagnostic queue"), createdAt: "2026-12-17T15:00:00Z" },
  // DEMO-4 also belongs to field-app, so overlap survives when neither blocker qualifies.
  components: ["field-app"], labels: ["offline", "diagnostics", "mobile"],
};
const page: PageEvidence = {
  ref: {
    product: "confluence", id: "100", title: "Field diagnostics integration",
    url: site + "/wiki/pages/100", updatedAt: "2026-12-19T14:00:00Z",
    excerpt: "DEMO-2, DEMO-3 and DEMO-4",
  },
  raw: "<p>DEMO-2, DEMO-3 and DEMO-4</p>",
};

function input(idea: Idea, available = true): Input {
  const pages = available ? [page] : [];
  return {
    idea, nowMs: NOW, currentRelated: [work], suppressed: false,
    confluenceAvailable: available, confluenceKeyPages: pages,
    signals: buildSignals(idea, [work], pages, NOW),
  };
}

export const demo = input(idea);

// C changes only the current state. Retain the original reconstructed parking evidence.
const { resolvedAt, ...priorCapture } = capture;
const stillOpen: Blocker = {
  ...priorCapture, nowState: "unresolved", statusCategory: "indeterminate", statusName: "In progress",
};

const control: Idea = {
  ...idea, id: "idea-6", jiraKey: "DEMO-6", title: "Offline map viewer",
  url: site + "/browse/DEMO-6", sourceRefs: [jira(6, "Offline map viewer")],
  problem: "Maps require connectivity.", proposedSolution: "Cache maps locally.",
  tags: ["offline"], components: ["maps"], domain: "maps",
  blockers: [{
    key: "DEMO-5", ref: jira(5, "Map tile licensing"), discovery: "issue-link",
    statusCategory: "new", statusName: "Open", labels: [], components: [],
    ...classifyBlocker({ statusCategory: "new", shelvedAt }),
  }],
};

// E is a score-input control. Keep the four specified facts, including the two
// historical resolutions. Regenerating signals filters pre-parking resolutions.
const early: Idea = {
  ...idea, blockers: [
    resolved(2, sync.ref.title, "offline", "2026-12-13T10:00:00Z"),
    resolved(3, capture.ref.title, "diagnostics", "2026-12-14T09:00:00Z"),
  ],
};
const earlySignals = demo.signals.map((signal): Signal => {
  if (signal.kind !== "blocker_resolved") return signal;
  const blocker = early.blockers.find(b => b.key === signal.sourceRef.key);
  if (!blocker?.resolvedAt) throw new Error("Missing fixture resolution");
  return {
    ...signal, observedAt: blocker.resolvedAt,
    id: [early.id, signal.kind, blocker.ref.id, blocker.resolvedAt].join(":"),
    evidence: blocker.key + " was resolved at " + blocker.resolvedAt + ".",
  };
});

export const cases = {
  A: demo, B: input(idea, false), C: input({ ...idea, blockers: [sync, stillOpen] }),
  D: input(control), E: { ...demo, idea: early, signals: earlySignals },
} satisfies Record<string, Input>;

export function evaluated(data: Input = demo) {
  return {
    ...data.idea,
    evaluation: {
      evaluatedAt: new Date(NOW).toISOString(), score: sparkScore(data),
      signals: [...data.signals], currentRelated: [...data.currentRelated],
      confluence: {
        configured: data.confluenceAvailable, available: data.confluenceAvailable,
        pages: data.confluenceKeyPages.map(p => "ref" in p ? p.ref : p),
      },
    },
  } satisfies Idea;
}
