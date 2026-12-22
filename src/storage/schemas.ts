import Ajv, { type ValidateFunction } from "ajv";
import idea from "../../schemas/idea.schema.json";
import proposal from "../../schemas/revival-proposal.schema.json";
import decision from "../../schemas/decision.schema.json";
import envelope from "../../schemas/storage-envelope.schema.json";
import type { Idea, IdeaDecision, RevivalProposal } from "../types/domain";
import { AppError } from "../types/errors";
import type { IdeaV2, ProposalV2 } from "./migrations";

export interface StorageEnvelope<T = unknown> {
  schemaVersion: number;
  recordId: string;
  createdAt: string;
  updatedAt: string;
  payload: T;
}

const ajv = new Ajv({ allErrors: true, ownProperties: true });
export const validateIdea = ajv.compile<IdeaV2 | Idea>(idea);
export const validateProposal = ajv.compile<ProposalV2 | RevivalProposal>(proposal);
export const validateDecision = ajv.compile<IdeaDecision>(decision);
export const validateEnvelope = ajv.compile<StorageEnvelope>(envelope);

// Repository writes must use these narrower validators after migration.
const v3 = { type: "object", properties: { schemaVersion: { const: 3 } } };
export const validateIdeaWrite = ajv.compile<Idea>({ ...idea, allOf: [v3] });
export const validateProposalWrite = ajv.compile<RevivalProposal>({ ...proposal, allOf: [v3] });

export function assertValid<T>(validate: ValidateFunction<T>, value: unknown): asserts value is T {
  if (validate(value)) return;
  const details = ajv.errorsText(validate.errors?.slice(0, 4), { separator: "; " });
  throw new AppError("SCHEMA_INVALID", details);
}

export function assertUnder240KiB(json: string): void {
  if (new TextEncoder().encode(json).byteLength >= 240 * 1024) {
    throw new AppError("SCHEMA_INVALID", "Serialized record must be below 240 KiB");
  }
}
