import { AppError } from "../../../../src/types/errors";
import type {
  GetIdeasResponse, ResolverError as Failure, ResolverName, ResolverRequest, ResolverResponse,
} from "../../../../src/types/resolver-contracts";

export type { ResolverName, ResolverRequest };
export type Result<K extends ResolverName> = Exclude<ResolverResponse<K>, { ok: false }>;

// Analysis can fail as a whole and still carry individual source failures.
type FailureReport = Failure<string> & { errors?: GetIdeasResponse["errors"]; historyBanner?: string };
export class ResolverError<Code extends string = string> extends AppError<Code> {
  constructor(code: Code, message: string, readonly errors: GetIdeasResponse["errors"] = [],
    details?: Failure<string>) {
    super(code, message, details?.fieldErrors, details?.retryAfterSeconds);
  }
}

const bridge = () => import("@forge/bridge");
let siteUrl: string | undefined;

export async function getPageContext() {
  const { view } = await bridge();
  const context = await view.getContext();
  siteUrl = context.siteUrl;
  return context;
}

function failed(response: object): response is FailureReport {
  return "ok" in response && response.ok === false;
}

export async function invoke<K extends ResolverName>(
  name: K, request: ResolverRequest<K>,
): Promise<Result<K>> {
  try {
    const forge = await bridge();
    const response = await forge.invoke<Result<K> | FailureReport>(name, request);
    const value = "body" in response ? response.body : response;
    if (failed(value)) {
      const rows = [...(value.errors ?? [])];
      if (value.historyBanner) rows.push(value.historyBanner);
      throw new ResolverError(value.code, value.message, rows, value);
    }
    return value;
  } catch (error) {
    if (error instanceof ResolverError) throw error;
    throw new ResolverError("BRIDGE_UNAVAILABLE", "Could not reach Second Spark. Reopen the app and try again.");
  }
}

type Endpoints = { [K in ResolverName]: (request: ResolverRequest<K>) => Promise<Result<K>> };
const endpoint = <K extends ResolverName>(name: K) => (request: ResolverRequest<K>) => invoke(name, request);

export const api = {
  healthCheck: endpoint("healthCheck"),
  getSettings: endpoint("getSettings"),
  saveSettings: endpoint("saveSettings"),
  listProjects: endpoint("listProjects"),
  listIssueTypes: endpoint("listIssueTypes"),
  listLinkTypes: endpoint("listLinkTypes"),
  listSpaces: endpoint("listSpaces"),
  runAnalysis: endpoint("runAnalysis"),
  getIdeas: endpoint("getIdeas"),
  getIdeaDetail: endpoint("getIdeaDetail"),
  createProposal: endpoint("createProposal"),
  updateBriefNextStep: endpoint("updateBriefNextStep"),
  dismissProposal: endpoint("dismissProposal"),
  dismissIdea: endpoint("dismissIdea"),
  snoozeIdea: endpoint("snoozeIdea"),
  restoreIdea: endpoint("restoreIdea"),
  createFollowUp: endpoint("createFollowUp"),
  retryFollowUpLink: endpoint("retryFollowUpLink"),
  seedDemo: endpoint("seedDemo"),
  clearDemo: endpoint("clearDemo"),
} satisfies Endpoints;

export async function openExternal(url: string) {
  let target: URL;
  try {
    target = new URL(url, siteUrl);
    if (!url.trim() || !["https:", "http:"].includes(target.protocol) || target.username || target.password) {
      throw new Error();
    }
  } catch {
    throw new AppError("VALIDATION", "This source has no valid web address.");
  }
  try {
    const { router } = await bridge();
    await router.open(target.href);
  } catch {
    const link = document.createElement("a");
    link.href = target.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.append(link);
    link.click();
    link.remove();
  }
}
