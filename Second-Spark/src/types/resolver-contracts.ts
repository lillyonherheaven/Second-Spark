import type {
  DiffCard, DiffRow, DismissReason, Freshness, Idea, IdeaDecision, IdeaId,
  IdeaListItem, ProjectSettings, RevivalProposal, ScoreBreakdown, SourceRef, DemoKeys, SeedStep, RevivalBrief, Visibility,
} from "./domain";
import type { FollowUpErrorCode, ResolverError } from "./errors";
import type { Candidate } from "../engine/candidates";

export type { FollowUpErrorCode, ResolverError } from "./errors";

export type IdeasTab = "worth" | "human" | "all" | "dismissed";
export interface ProjectRequest { projectKey: string }
export interface IdeaRequest { ideaId: IdeaId }

export type GetIdeasRequest = ProjectRequest & { tab: IdeasTab };
export type GetIdeasResponse = {
  ideas: IdeaListItem[];
  totalCount: number;
  snoozedCount: number;
  lastScanAt?: string;
  errors: (string | AnalysisError)[];
};

export type GetIdeaDetailRequest = IdeaRequest;
export type GetIdeaDetailResponse = {
  visibility?: Visibility;
  suggestedNextStep?: string;
  idea: Idea;
  proposal?: RevivalProposal;
  decision?: IdeaDecision;
  diff: DiffCard;
  breakdown: ScoreBreakdown | null;
  freshness: Freshness;
  thenNow: DiffRow[];
  evidence: SourceRef[];
};

export interface ProposalRequest { proposalId: string }
export type CreateFollowUpRequest = ProposalRequest & {
  confirm: true; assignToOwner?: boolean;
  reviewed?: { projectKey: string; issueTypeId: string; linkTypeName: string; summary: string; briefHash: string };
};
export type LinkResult = { link: NonNullable<RevivalProposal["linkStatus"]>; linkError?: string };
export type RetryFollowUpLinkRequest = ProposalRequest;
export type RetryFollowUpLinkResponse = LinkResult | ResolverError<FollowUpErrorCode>;
export type CreateFollowUpResponse = ({ ok: true; issueKey: string; issueUrl: string; adopted: boolean } & LinkResult)
  | ResolverError<FollowUpErrorCode>;

export type UpdateBriefNextStepRequest = ProposalRequest & { text: string };
export type UpdateBriefNextStepResponse = { ok: true; brief: RevivalBrief; briefHash: string } | ResolverError<"VALIDATION" | "NOT_FOUND" | "STATE">;

export type DemoErrorCode = "FORBIDDEN" | "VALIDATION" | "ALREADY_SEEDED" | "WORKFLOW_UNSUPPORTED" | "RATE_LIMITED" | "UPSTREAM";
export type ClearDemoRequest = ProjectRequest & { confirmProjectKey: string };
export type ClearDemoResponse = { ok: true; deleted: number } | ResolverError<DemoErrorCode>;

export type GetSettingsRequest = ProjectRequest;
export type GetSettingsResponse = {
  settings: ProjectSettings; canEdit: boolean; seedNext?: SeedStep | "analyze"; confluenceSnippet?: string;
};

export type SaveSettingsRequest = { settings: ProjectSettings };
export type SaveSettingsResponse = GetSettingsResponse;

export type RunAnalysisRequest = ProjectRequest;
export interface AnalysisError {
  source: "jira" | "confluence" | "storage" | "analysis";
  code: string;
  message: string;
  key?: string;
  retryAfterSeconds?: number;
}
export interface AnalysisReport {
  ideas: Idea[];
  candidates: Candidate[];
  errors: AnalysisError[];
  integrations: {
    jira: "ok" | "unavailable";
    confluence: "ok" | "not_configured" | "unavailable";
  };
  historyReadable: boolean;
  historyBanner?: string;
}
export type RunAnalysisResponse = AnalysisReport & ({ ok: true } | ResolverError<string>);

export type DismissIdeaRequest = IdeaRequest & { reason: DismissReason; note?: string };
export type DismissIdeaResponse = { ok: true; visibility: Visibility } | ResolverError<string>;

export type SnoozeIdeaRequest = IdeaRequest & { days?: 30 };
export type SnoozeIdeaResponse = { ok: true; snoozedUntil: string } | ResolverError<string>;

export type RestoreIdeaRequest = IdeaRequest;
export type RestoreIdeaResponse = { ok: true } | ResolverError<string>;

export type CreateProposalRequest = IdeaRequest;
export type CreateProposalResponse = RevivalProposal | ResolverError<"NOT_FOUND" | "NOT_ELIGIBLE" | "SUPPRESSED">;
export type DismissProposalRequest = IdeaRequest & { reason?: DismissReason };
export type DismissProposalResponse = DismissIdeaResponse;

export type SeedDemoRequest = ClearDemoRequest & { step: SeedStep };
export type SeedDemoResponse = {
  ok: true; step: SeedStep; created: DemoKeys; next: SeedStep | "analyze"; confluenceSnippet?: string;
} | (ResolverError<DemoErrorCode> & { step: SeedStep });

type Jira = import("../integrations/jira.client").JiraClient;
type Confluence = import("../integrations/confluence.client").ConfluenceClient;
export type HealthCheckRequest = Record<string, never>;
export type IntegrationStatus = "ok" | "not_installed" | "no_scope" | "unavailable" | "rate_limited";
export type HealthCheckResponse = { ok: true; jira: IntegrationStatus; confluence: IntegrationStatus };
export type ListProjectsRequest = Record<string, never>;
export type ListProjectsResponse = Awaited<ReturnType<Jira["listProjects"]>>;
export type ListIssueTypesRequest = ProjectRequest;
export type ListIssueTypesResponse = Awaited<ReturnType<Jira["listIssueTypes"]>>;
export type ListLinkTypesRequest = Record<string, never>;
export type ListLinkTypesResponse = Awaited<ReturnType<Jira["listLinkTypes"]>>;
export type ListSpacesRequest = { query?: string; cursor?: string };
export type ListSpacesResponse = Awaited<ReturnType<Confluence["listSpaces"]>>;

type Contract<Request, Response> = { request: Request; response: Response };

export interface ResolverContracts {
  healthCheck: Contract<HealthCheckRequest, HealthCheckResponse>;
  getIdeas: Contract<GetIdeasRequest, GetIdeasResponse>;
  getIdeaDetail: Contract<GetIdeaDetailRequest, GetIdeaDetailResponse>;
  createFollowUp: Contract<CreateFollowUpRequest, CreateFollowUpResponse>;
  updateBriefNextStep: Contract<UpdateBriefNextStepRequest, UpdateBriefNextStepResponse>;
  clearDemo: Contract<ClearDemoRequest, ClearDemoResponse>;
  getSettings: Contract<GetSettingsRequest, GetSettingsResponse>;
  saveSettings: Contract<SaveSettingsRequest, SaveSettingsResponse>;
  runAnalysis: Contract<RunAnalysisRequest, RunAnalysisResponse>;
  retryFollowUpLink: Contract<RetryFollowUpLinkRequest, RetryFollowUpLinkResponse>;
  dismissIdea: Contract<DismissIdeaRequest, DismissIdeaResponse>;
  snoozeIdea: Contract<SnoozeIdeaRequest, SnoozeIdeaResponse>;
  restoreIdea: Contract<RestoreIdeaRequest, RestoreIdeaResponse>;
  createProposal: Contract<CreateProposalRequest, CreateProposalResponse>;
  dismissProposal: Contract<DismissProposalRequest, DismissProposalResponse>;
  seedDemo: Contract<SeedDemoRequest, SeedDemoResponse>;
  listIssueTypes: Contract<ListIssueTypesRequest, ListIssueTypesResponse>;
  listProjects: Contract<ListProjectsRequest, ListProjectsResponse>;
  listLinkTypes: Contract<ListLinkTypesRequest, ListLinkTypesResponse>;
  listSpaces: Contract<ListSpacesRequest, ListSpacesResponse>;
}

export type ResolverName = keyof ResolverContracts;
export type ResolverRequest<K extends ResolverName> = ResolverContracts[K]["request"];
export type ResolverResponse<K extends ResolverName> = ResolverContracts[K]["response"] | ResolverError<string>;
