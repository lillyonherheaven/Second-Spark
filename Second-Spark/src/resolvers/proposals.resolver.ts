import { buildBrief } from "../engine/brief";
import { briefHash, buildProposal, proposalId } from "../engine/proposal-builder";
import { isSuppressed, withCurrentDecision } from "../engine/visibility";
import * as store from "../storage/repository";
import type {
  CreateProposalRequest, CreateProposalResponse, UpdateBriefNextStepRequest, UpdateBriefNextStepResponse,
} from "../types/resolver-contracts";

export async function createProposal({ ideaId }: CreateProposalRequest, nowMs = Date.now()): Promise<CreateProposalResponse> {
  let idea = await store.getIdea(ideaId);
  if (!idea) return { ok: false, code: "NOT_FOUND", message: "Idea not found." };
  const decision = await store.getDecision(ideaId);
  idea = withCurrentDecision(idea, decision, nowMs);
  if (isSuppressed(idea, decision, nowMs)) {
    return { ok: false, code: "SUPPRESSED", message: "This idea is suppressed." };
  }
  if (!idea.evaluation?.score.pass) {
    return { ok: false, code: "NOT_ELIGIBLE", message: "The idea does not pass the reopening gates." };
  }
  const id = proposalId(idea);
  const existing = await store.getProposal(id);
  if (existing && !("needsBriefRebuild" in existing)) {
    // A new analysis can validate the same blocker set after a temporary change.
    if (!existing.stale || !["draft", "accepted"].includes(existing.state) ||
        Date.parse(idea.evaluation.evaluatedAt) <= Date.parse(existing.updatedAt)) return existing;
    const brief = buildBrief(idea, idea.evaluation.score, nowMs);
    if (existing.brief.proposedNextStep.editedByUser) brief.proposedNextStep = existing.brief.proposedNextStep;
    const refreshed = { ...buildProposal(idea, brief, nowMs), createdAt: existing.createdAt };
    await store.saveProposal(refreshed, existing.state);
    return refreshed;
  }

  const draft = buildProposal(idea, buildBrief(idea, idea.evaluation.score, nowMs), nowMs);
  if (existing) {
    // Keep the lifecycle and issue identity when upgrading a legacy proposal.
    const { needsBriefRebuild, ...legacy } = existing;
    Object.assign(draft, legacy, { brief: draft.brief, briefHash: draft.briefHash, updatedAt: draft.updatedAt });
  }
  try {
    await store.saveProposal(draft, existing?.state ?? null);
  } catch (error) {
    const winner = await store.getProposal(id);
    if (winner && !("needsBriefRebuild" in winner)) return winner;
    throw error;
  }
  return draft;
}

export async function updateBriefNextStep({ proposalId, text }: UpdateBriefNextStepRequest,
  nowMs = Date.now()): Promise<UpdateBriefNextStepResponse> {
  if (typeof text !== "string" || !text.trim() || [...text].length > 500 || /\p{Cc}/u.test(text)) {
    return { ok: false, code: "VALIDATION", message: "Use 1–500 characters without control characters." };
  }
  const proposal = await store.getProposal(proposalId);
  if (!proposal) return { ok: false, code: "NOT_FOUND", message: "Proposal not found." };
  if ("needsBriefRebuild" in proposal || proposal.state !== "draft" || proposal.stale) {
    return { ok: false, code: "STATE", message: "Only a current draft can be edited." };
  }
  const brief = { ...proposal.brief, proposedNextStep: { text, editedByUser: true } };
  const hash = briefHash(brief);
  try {
    await store.saveProposal({ ...proposal, brief, briefHash: hash,
      suggestedNextSteps: [text], updatedAt: new Date(nowMs).toISOString() }, "draft");
  } catch (error) {
    const latest = await store.getProposal(proposalId);
    if (!latest) return { ok: false, code: "NOT_FOUND", message: "Proposal not found." };
    if (latest.state !== "draft") return { ok: false, code: "STATE", message: "The draft changed during editing." };
    throw error;
  }
  return { ok: true, brief, briefHash: hash };
}
