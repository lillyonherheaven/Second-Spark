import { AppError } from "../types/errors";
import type { IdeaId, KvsKey } from "../types/domain";

export const PROJECT_PATTERN = "^[A-Z][A-Z0-9_]{1,9}$";
export const IDEA_PATTERN = "^idea-(?:[0-9]+|[A-Z][A-Z0-9_]{1,9}-[0-9]+)$";
const projectPattern = new RegExp(PROJECT_PATTERN);
const ideaPattern = new RegExp(IDEA_PATTERN);

function part(value: string, pattern: RegExp, name: string) {
  if (typeof value !== "string" || value.length > 128 || !pattern.test(value)) {
    throw new AppError("VALIDATION", "Invalid " + name);
  }
  return value;
}

export const projectPart = (key: string) => part(key, projectPattern, "project key");
function assertIdeaId(id: string): asserts id is IdeaId {
  part(id, ideaPattern, "idea ID");
}

export function ideaPart(id: string): IdeaId {
  assertIdeaId(id);
  return id;
}
export const proposalPart = (id: string) => part(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, "proposal ID");

export const projectSettingsKey = (key: string): KvsKey => `ss:v1:settings:project:${projectPart(key)}`;
export const globalSettingsKey = (): KvsKey => "ss:v1:settings:global";
export const scanLastKey = (key: string): KvsKey => `ss:v1:scan:last:${projectPart(key)}`;
export const decisionKey = (id: string): KvsKey => `ss:v1:decision:${ideaPart(id)}`;
export const seedKey = (key: string): KvsKey => `ss:v1:seed:${projectPart(key)}`;
