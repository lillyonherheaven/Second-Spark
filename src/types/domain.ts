export const LIMITS = {
  excerptChars: 240,
  blockers: 10,
  signals: 20,
  currentRelated: 10,
  confluenceContext: 5,
  decisionHistory: 20,
} as const;

export type IdeaId = `idea-${string}`;
export type IdeaStatus = "dormant" | "revived" | "dismissed" | "archived";
export type Provenance = "observed" | "reconstructed" | "inferred" | "unknown";
export type ExtractionMethod = "section" | "heuristic" | "summary-only";
export type SignalKind =
  | "blocker_resolved"
  | "related_work_created"
  | "related_page_updated"
  | "related_work_updated";

export interface SourceRef {
  product: "jira" | "confluence";
  id: string;
  key?: string;
  title: string;
  url: string;
  createdAt?: string;
  updatedAt?: string;
  excerpt?: string;
  keys?: string[];
}

export interface ResolvedBy {
  accountId: string;
  displayName: string;
}

export type BlockerState = "resolved" | "unresolved" | "unknown";

export interface Blocker {
  key: string;
  ref: SourceRef;
  discovery: "issue-link" | "description-section";
  linkType?: string;
  statusName?: string;
  statusCategory: "new" | "indeterminate" | "done" | "unknown";
  nowState: BlockerState;
  resolvedAt?: string;
  resolvedBy?: ResolvedBy;
  thenState: BlockerState;
  thenProvenance: Provenance;
  thenAt?: string;
  components: string[];
  labels: string[];
}

export interface Idea {
  historyReadable?: boolean;
  relatedCandidates?: SourceRef[];
  schemaVersion: 3;
  id: IdeaId;
  jiraKey: string;
  projectKey: string;
  url: string;
  title: string;
  problem: string;
  proposedSolution: string;
  extractionMethod: ExtractionMethod;
  resolutionName?: string;
  rejectionNote?: string;
  tags: string[];
  components: string[];
  domain: string;
  status: IdeaStatus;
  dormancy: "natural" | "marked";
  ownerAccountId?: string;
  authorAccountId?: string;
  shelvedAt?: string;
  shelvedAtSource: "changelog" | "resolutiondate" | "label-changelog" | "unknown";
  blockers: Blocker[];
  sourceRefs: SourceRef[];
  evaluation?: Evaluation;
  dismissedAt?: string;
  demo?: boolean;
  rejected?: boolean;
  createdAt: string;
  updatedAt: string;
  lastActivityAt: string;
}

export interface Signal {
  schemaVersion: 1;
  id: string;
  ideaId: IdeaId;
  kind: SignalKind;
  sourceRef: SourceRef;
  observedAt: string;
  weight: number;
  evidence: string;
}

export interface ScoreComponent {
  name: "B" | "O" | "M" | "X" | "R";
  value: number;
  weight: number;
  contribution: number;
}

export interface SparkScore {
  ideaId: IdeaId;
  value: number;
  band: "quiet" | "promising" | "strong";
  confidence: number;
  mode: "full" | "jira-only";
  components: ScoreComponent[];
  gates: Record<"G1" | "G2" | "G3" | "G4" | "G5", boolean>;
  pass: boolean;
  formulaVersion: "2.0";
  generatedAt: string;
}

export interface RelatedWork {
  ref: SourceRef;
  components: string[];
  labels: string[];
}

export interface Evaluation {
  evaluatedAt: string;
  score: SparkScore;
  signals: Signal[];
  currentRelated: RelatedWork[];
  confluence: { configured: boolean; available: boolean; pages: SourceRef[] };
}

export type ProposalState =
  | "draft"
  | "accepted"
  | "dismissed"
  | "creating"
  | "created"
  | "creation_uncertain";

export interface RevivalProposal {
  schemaVersion: 3;
  id: string;
  ideaId: IdeaId;
  state: ProposalState;
  title: string;
  problemThen: string;
  whyNow: string;
  evidenceNow: string[];
  suggestedNextSteps: string[];
  score: SparkScore;
  evidenceRefs: SourceRef[];
  brief: RevivalBrief;
  briefHash: string;
  blockerFingerprint?: string;
  createdJiraIssueKey?: string;
  createdJiraIssueId?: string;
  creationProjectKey?: string;
  adopted?: boolean;
  stale?: boolean;
  linkStatus?: "linked" | "already-linked" | "failed" | "skipped";
  lastError?: string;
  creatingAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type DismissReason = "outdated" | "duplicate" | "not_priority";
export type Visibility = "visible" | "snoozed" | "dismissed";

// H.2: nested evidence and link shapes are provisional.
export interface BriefEvidence {
  text: string;
  sourceUrl: string;
}

export interface RevivalBrief {
  schemaVersion: 1;
  problem: BriefEvidence;
  originalBlockers: BriefEvidence[];
  whatChanged: BriefEvidence[];
  confluenceContext: BriefEvidence[];
  proposedNextStep: { text: string; editedByUser: boolean };
  sourceLinks: SourceRef[];
  notVerified: string[];
  scoreLine: string;
}

// H.3: decision metadata and history entries are provisional.
export interface DecisionEvent {
  visibility: Visibility;
  reason?: DismissReason;
  snoozedUntil?: string;
  accountId: string;
  byAccountId?: string;
  scoreAtTime?: number | null;
  note?: string;
  at: string;
}

export interface IdeaDecision {
  schemaVersion: 1;
  ideaId: IdeaId;
  visibility: Visibility;
  reason?: DismissReason;
  dismissed?: {
    reason: DismissReason;
    note?: string;
    at?: string;
    atBlockerResolvedAt?: string | null;
  };
  snoozedUntil?: string;
  updatedAt: string;
  history: DecisionEvent[];
}

// D.7: provisional settings and seed tracking.
export interface ProjectSettings {
  projectKey: string;
  includeMarkedIdeas?: boolean;
  confluenceSpaceId?: string;
  followUp?: {
    issueTypeId: string; targetProjectKey?: string; projectKey?: string; linkTypeName?: string;
    assignToOwner?: boolean;
  };
  linkTypeName?: string;
  confluenceSpaceKey?: string;
  followUpIssueTypeId?: string;
  dormantDays: number;
}

export const DEMO_ROLES = ["idea", "blocker-a", "blocker-b", "control", "control-blocker", "related", "unrelated"] as const;
export const SEED_STEPS = ["create", "park", "unblock", "current"] as const;
export type DemoRole = typeof DEMO_ROLES[number];
export type SeedStep = typeof SEED_STEPS[number];
export type DemoKeys = Partial<Record<DemoRole, string>>;

export interface SeedProgress {
  projectKey: string;
  created?: DemoKeys;
  next?: SeedStep | "analyze";
  pendingRole?: DemoRole;
  component?: { id: string } | { name: string } | null;
  createdIssueKeys: string[];
  completed: boolean;
  updatedAt: string;
}

// Presentation only. Do not persist these derived values.
export interface ChipRef {
  label: string;
  url: string;
  product: SourceRef["product"];
}

export interface DiffRow {
  key: string;
  countsTowardScore: boolean;
  note?: "resolved-before-parking" | "unavailable";
  resolvedAt?: string;
  resolvedBy?: ResolvedBy;
  thenAt?: string;
  label: string;
  then: string;
  now: string;
  provenance: Provenance;
  sources: ChipRef[];
}

export interface DiffCard {
  historyReadable?: boolean;
  title: string;
  summary: string;
  rows: DiffRow[];
}

export interface Freshness {
  unblocked: string;
  checked: string;
  status: "fresh" | "aging" | "stale";
  evaluatedAt?: string;
  stale: boolean;
  reason?: string;
}

export interface BreakdownRow extends ScoreComponent {
  points: number;
  headroom: number;
  label: string;
  explanation: string;
}

export interface ScoreBreakdown {
  totalUnrounded: number;
  gateSentences: Record<keyof SparkScore["gates"], string>;
  rows: BreakdownRow[];
  gates: SparkScore["gates"];
  pass: boolean;
  value: number;
}

export type RevivalStamp = "ALREADY REVIVED" | "WORTH REOPENING" | "NEEDS A HUMAN REVIEW" | "NEW EVIDENCE";

export interface IdeaListItem {
  stamp?: RevivalStamp;
  demo?: boolean;
  diffSummary: string;
  dismissReason?: DismissReason;
  dismissedAt?: string;
  id: IdeaId;
  jiraKey: string;
  title: string;
  status: IdeaStatus;
  visibility: Visibility;
  score?: SparkScore;
  freshness: Freshness;
  shelvedAt?: string;
  snoozedUntil?: string;
}

export const ENTITIES = {
  idea: "second-spark-idea",
  snapshot: "second-spark-snapshot",
  proposal: "second-spark-proposal",
} as const;

export type KvsKey =
  | `ss:v1:settings:project:${string}`
  | "ss:v1:settings:global"
  | `ss:v1:scan:last:${string}`
  | `ss:v1:decision:${IdeaId}`
  | `ss:v1:seed:${string}`;

export const SCOPES = [
  "storage:app",
  "read:jira-work",
  "write:jira-work",
  "read:page:confluence",
  "read:space:confluence",
] as const;
