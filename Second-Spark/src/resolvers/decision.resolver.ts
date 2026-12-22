import { latestResolutionMs, visibility } from "../engine/visibility";
import * as store from "../storage/repository";
import type { IdeaDecision, IdeaId, Visibility } from "../types/domain";
import type {
  DismissIdeaRequest, DismissIdeaResponse, DismissProposalRequest, RestoreIdeaRequest, RestoreIdeaResponse,
  SnoozeIdeaRequest, SnoozeIdeaResponse,
} from "../types/resolver-contracts";

async function record(ideaId: IdeaId, accountId: string, nowMs: number, state: Visibility,
  dismissal?: Pick<DismissIdeaRequest, "reason" | "note">, snoozedUntil?: string) {
  if (!accountId) return { ok: false, code: "FORBIDDEN", message: "Sign in to record a decision." } as const;
  const idea = await store.getIdea(ideaId);
  if (!idea) return { ok: false, code: "NOT_FOUND", message: "Idea not found." } as const;
  const previous = await store.getDecision(ideaId);
  if (state === "visible" && visibility(idea, previous, nowMs) === "visible") {
    return { ok: false, code: "NOTHING_TO_RESTORE", message: "The idea is already visible." } as const;
  }
  const at = new Date(nowMs).toISOString();
  const latest = latestResolutionMs(idea);
  const event = {
    at, accountId, byAccountId: accountId, scoreAtTime: idea.evaluation?.score.value ?? null,
    visibility: state, ...dismissal, ...(snoozedUntil && { snoozedUntil }),
  };
  const decision: IdeaDecision = {
    schemaVersion: 1, ideaId, updatedAt: at, visibility: state,
    history: [...(previous?.history ?? []).slice(-19), event],
    ...(snoozedUntil && { snoozedUntil }),
    ...(dismissal && { dismissed: {
      ...dismissal, at, atBlockerResolvedAt: Number.isFinite(latest) ? new Date(latest).toISOString() : null,
    } }),
  };
  await store.saveDecision(decision);
  return { ok: true } as const;
}

export async function dismissIdea({ ideaId, reason, note }: DismissIdeaRequest, accountId: string,
  nowMs = Date.now()): Promise<DismissIdeaResponse> {
  if (!["outdated", "duplicate", "not_priority"].includes(reason) ||
      (note !== undefined && (typeof note !== "string" || [...note].length > 200))) {
    return { ok: false, code: "VALIDATION", message: "Choose a reason and use at most 200 characters for the note." };
  }
  const result = await record(ideaId, accountId, nowMs, "dismissed", { reason, ...(note && { note }) });
  return result.ok ? { ok: true, visibility: "dismissed" } : result;
}

/** @deprecated Use dismissIdea. */
export function dismissProposal({ ideaId }: DismissProposalRequest, accountId: string, nowMs = Date.now()) {
  return dismissIdea({ ideaId, reason: "not_priority" }, accountId, nowMs);
}

export async function snoozeIdea({ ideaId, days = 30 }: SnoozeIdeaRequest, accountId: string,
  nowMs = Date.now()): Promise<SnoozeIdeaResponse> {
  if (days !== 30) return { ok: false, code: "VALIDATION", message: "Snooze must be 30 days." };
  const snoozedUntil = new Date(nowMs + 30 * 86400000).toISOString();
  const result = await record(ideaId, accountId, nowMs, "snoozed", undefined, snoozedUntil);
  return result.ok ? { ok: true, snoozedUntil } : result;
}

export function restoreIdea({ ideaId }: RestoreIdeaRequest, accountId: string,
  nowMs = Date.now()): Promise<RestoreIdeaResponse> {
  return record(ideaId, accountId, nowMs, "visible");
}
