import { Filter, FilterConditions, Sort, kvs } from "@forge/kvs";
import Ajv, { type ValidateFunction } from "ajv";
import envelopeSchema from "../../schemas/storage-envelope.schema.json";
import type { Snapshot } from "../engine/then-now";
import {
  DEMO_ROLES, SEED_STEPS, ENTITIES, LIMITS, type Idea, type IdeaDecision, type IdeaStatus, type KvsKey, type ProjectSettings,
  type ProposalState, type RevivalProposal, type SeedProgress,
} from "../types/domain";
import { AppError } from "../types/errors";
import * as keys from "./keys";
import { migrateIdea, migrateProposal, type ProposalMigration } from "./migrations";
import {
  assertUnder240KiB, assertValid, type StorageEnvelope, validateDecision, validateEnvelope,
  validateIdea, validateIdeaWrite, validateProposal, validateProposalWrite,
} from "./schemas";

const ajv = new Ajv({ allErrors: true, ownProperties: true });
const timestamp = envelopeSchema.definitions.timestamp;
const project = { type: "string", pattern: keys.PROJECT_PATTERN, maxLength: 10 };
const issueKey = { type: "string", pattern: "^[A-Z][A-Z0-9_]{1,9}-[0-9]+$", maxLength: 128 };

function strictObject(properties: Record<string, object>, required = Object.keys(properties)) {
  return { type: "object", properties, required, additionalProperties: false };
}

export type GlobalSettings = Omit<ProjectSettings, "projectKey">;
const linkTypeName = { type: "string", minLength: 1, maxLength: 128 };
const settings = {
  includeMarkedIdeas: { type: "boolean" },
  confluenceSpaceId: { type: "string", pattern: "^[0-9]{1,20}$", maxLength: 20 },
  followUp: strictObject({
    issueTypeId: { type: "string", pattern: "^[0-9]+$", maxLength: 128 },
    targetProjectKey: project, projectKey: project, linkTypeName,
    assignToOwner: { type: "boolean" },
  }, ["issueTypeId"]),
  linkTypeName,
  dormantDays: { type: "integer", minimum: 0 },
  confluenceSpaceKey: { type: "string", minLength: 1, maxLength: 256 },
  followUpIssueTypeId: { type: "string", minLength: 1, maxLength: 128 },
};
const validateGlobal = ajv.compile<GlobalSettings>(strictObject(settings, ["dormantDays"]));
const validateProject = ajv.compile<ProjectSettings>(
  strictObject({ ...settings, projectKey: project }, ["projectKey", "dormantDays"]));
const validateTime = ajv.compile<string>(timestamp);
const validateSeed = ajv.compile<SeedProgress>(strictObject({
  projectKey: project, completed: { type: "boolean" }, updatedAt: timestamp,
  created: strictObject(Object.fromEntries(DEMO_ROLES.map(role => [role, issueKey])), []),
  pendingRole: { enum: DEMO_ROLES },
  next: { enum: [...SEED_STEPS, "analyze"] },
  component: { anyOf: [
    strictObject({ id: { type: "string", minLength: 1, maxLength: 128 } }),
    strictObject({ name: { type: "string", minLength: 1, maxLength: 256 } }),
    { type: "null" },
  ] },
  createdIssueKeys: { type: "array", maxItems: 100, items: issueKey },
}, ["projectKey", "completed", "updatedAt", "createdIssueKeys"]));

export interface StoredSnapshot extends Snapshot {
  ideaId: Idea["id"];
}

const validateSnapshot = ajv.compile<StoredSnapshot>(strictObject({
  ideaId: { type: "string", maxLength: 128, pattern: keys.IDEA_PATTERN },
  capturedAt: timestamp,
  blockers: {
    type: "array", maxItems: LIMITS.blockers,
    items: strictObject({
      key: issueKey, statusCategory: { enum: ["new", "indeterminate", "done", "unknown"] },
    }),
  },
}));

export class InvalidRecordError extends AppError<"SCHEMA_INVALID"> {
  constructor(readonly recordId: string, details: string) {
    super("SCHEMA_INVALID", recordId + ": " + details);
  }
}

function checked<T>(id: string, operation: () => T): T {
  try {
    return operation();
  } catch (error) {
    if (error instanceof AppError && error.code === "SCHEMA_INVALID") {
      throw new InvalidRecordError(id, error.message);
    }
    throw error;
  }
}

function verify(id: string, ok: boolean) {
  if (!ok) throw new InvalidRecordError(id, "Stored identity or index fields do not match the record");
}

// Include the key and outer attributes in the budget, keeping the value strictly below 240 KiB.
function budget(id: string, value: unknown) {
  checked(id, () => assertUnder240KiB(JSON.stringify({ key: id, value })));
}

function wrap<T>(recordId: string, payload: T, validate: ValidateFunction<T>,
  createdAt: string, updatedAt = createdAt): StorageEnvelope<T> {
  const record = { schemaVersion: 1, recordId, createdAt, updatedAt, payload };
  checked(recordId, () => {
    assertValid(validateEnvelope, record);
    assertValid(validate, payload);
  });
  return record;
}

function unwrap<T>(id: string, raw: unknown, validate: ValidateFunction<T>): StorageEnvelope<T> {
  return checked(id, () => {
    assertValid(validateEnvelope, raw);
    if (raw.recordId !== id || raw.schemaVersion !== 1) {
      throw new AppError("SCHEMA_INVALID", "Unexpected envelope version or record ID");
    }
    const payload = raw.payload;
    assertValid(validate, payload);
    return { ...raw, payload };
  });
}

function entityRecord<T>(key: string, row: unknown, validate: ValidateFunction<T>,
  attributes: (payload: T) => Record<string, string>): T {
  budget(key, row);
  if (!row || typeof row !== "object" || !("payload" in row)) {
    throw new InvalidRecordError(key, "Missing entity payload");
  }
  const record = unwrap(key, row.payload, validate);
  const payload = record.payload;
  if (payload && typeof payload === "object") {
    if ("createdAt" in payload) verify(key, record.createdAt === payload.createdAt);
    if ("updatedAt" in payload) verify(key, record.updatedAt === payload.updatedAt);
    if ("capturedAt" in payload) {
      verify(key, record.createdAt === payload.capturedAt && record.updatedAt === payload.capturedAt);
    }
  }
  const expected = attributes(record.payload);
  const entries = Object.entries(row);
  verify(key, entries.length === Object.keys(expected).length + 1 &&
    entries.every(([name, value]) => name === "payload" ||
      (Object.hasOwn(expected, name) && expected[name] === value)));
  return record.payload;
}

type Entity = typeof ENTITIES[keyof typeof ENTITIES];

// The only SDK query adapter. Continue even when a page contains no results.
async function* indexed(entity: Entity, index: string, partition: string) {
  let cursor: string | undefined;
  do {
    const query = kvs.entity<unknown>(entity).query().index(index, { partition: [partition] })
      .sort(Sort.DESC).limit(20);
    if (cursor) query.cursor(cursor);
    const page = await query.getMany();
    yield* page.results;
    cursor = page.nextCursor;
  } while (cursor);
}

export interface Listing<T> {
  items: T[];
  errors: { recordId: string; code: "SCHEMA_INVALID"; message: string }[];
}

async function list<T>(entity: Entity, index: string, partition: string,
  decode: (id: string, value: unknown) => T): Promise<Listing<T>> {
  const result: Listing<T> = { items: [], errors: [] };
  for await (const { key, value } of indexed(entity, index, partition)) {
    try {
      result.items.push(decode(key, value));
    } catch (error) {
      if (!(error instanceof InvalidRecordError)) throw error;
      result.errors.push({ recordId: key, code: error.code, message: error.message });
    }
  }
  return result;
}

function ideaAttrs({ status, projectKey, updatedAt }: Pick<Idea, "status" | "projectKey" | "updatedAt">) {
  return { status, projectKey, updatedAt };
}

function readIdea(id: string, row: unknown) {
  const data = entityRecord(id, row, validateIdea, ideaAttrs);
  verify(id, data.id === id);
  const idea = migrateIdea(data);
  checked(id, () => assertValid(validateIdeaWrite, idea));
  return idea;
}

export async function saveIdea(idea: Idea) {
  const id = keys.ideaPart(idea.id);
  keys.projectPart(idea.projectKey);
  const payload = wrap(id, idea, validateIdeaWrite, idea.createdAt, idea.updatedAt);
  const row = { ...ideaAttrs(idea), payload };
  budget(id, row);
  await kvs.entity(ENTITIES.idea).set(id, row, { keyPolicy: "OVERRIDE" });
}

export async function getIdea(id: string) {
  const row = await kvs.entity(ENTITIES.idea).get(keys.ideaPart(id));
  return row === undefined ? undefined : readIdea(id, row);
}

export function listIdeasByProject(projectKey: string) {
  return list(ENTITIES.idea, "by-project", keys.projectPart(projectKey), readIdea);
}

export function listIdeasByStatus(status: IdeaStatus) {
  return list(ENTITIES.idea, "by-status", status, readIdea);
}

function readSnapshot(id: string, row: unknown) {
  const snapshot = entityRecord(id, row, validateSnapshot, ({ ideaId, capturedAt }) => ({ ideaId, capturedAt }));
  verify(id, id.startsWith(snapshot.ideaId + ":snapshot:"));
  return snapshot;
}

export function listSnapshots(ideaId: string) {
  return list(ENTITIES.snapshot, "by-idea", keys.ideaPart(ideaId), readSnapshot);
}

export async function latestSnapshot(ideaId: string) {
  for await (const row of indexed(ENTITIES.snapshot, "by-idea", keys.ideaPart(ideaId))) {
    return readSnapshot(row.key, row.value);
  }
  return undefined;
}

const snapshotLimit = 50;

export async function appendSnapshot(snapshot: StoredSnapshot) {
  const { ideaId, capturedAt } = snapshot;
  keys.ideaPart(ideaId);
  checked(ideaId, () => assertValid(validateSnapshot, snapshot));
  // Bounded immutable slots prevent concurrent writers from exceeding the cap.
  // Even malformed records occupy slots. A transaction conflict must never become an overwrite.
  const used = new Set<string>();
  for await (const row of indexed(ENTITIES.snapshot, "by-idea", ideaId)) {
    used.add(row.key);
    if (used.size >= snapshotLimit) {
      throw new AppError("SNAPSHOT_LIMIT", "Snapshot limit reached for " + ideaId);
    }
  }
  let slot = 1;
  const prefix = ideaId + ":snapshot:";
  while (used.has(prefix + slot)) slot++;
  const id = prefix + slot;
  const payload = wrap(id, snapshot, validateSnapshot, capturedAt);
  const row = { ideaId, capturedAt, payload };
  budget(id, row);
  await kvs.transact().set(id, row, {
    entityName: ENTITIES.snapshot,
    conditions: new Filter<typeof row>().and("ideaId", FilterConditions.notExists()),
  }).execute();
  return id;
}

export type ReadProposal = RevivalProposal |
  (Extract<ProposalMigration, { needsBriefRebuild: true }>["proposal"] & { needsBriefRebuild: true });

function proposalAttrs({ ideaId, state, createdAt }: Pick<RevivalProposal, "ideaId" | "state" | "createdAt">) {
  return { ideaId, state, createdAt };
}

function proposalRow(proposal: RevivalProposal) {
  const id = keys.proposalPart(proposal.id);
  keys.ideaPart(proposal.ideaId);
  const payload = wrap(id, proposal, validateProposalWrite, proposal.createdAt, proposal.updatedAt);
  const row = { ...proposalAttrs(proposal), payload };
  budget(id, row);
  return row;
}

function readProposal(id: string, row: unknown): ReadProposal {
  const record = entityRecord(id, row, validateProposal, proposalAttrs);
  verify(id, record.id === id);
  const result = migrateProposal(record);
  if (result.needsBriefRebuild) return { ...result.proposal, needsBriefRebuild: true };
  return result.proposal;
}

// null inserts a new draft. An expected state guards edits and the one-way create claim.
export async function saveProposal(proposal: RevivalProposal, expected?: ProposalState | null) {
  const row = proposalRow(proposal);
  if (expected !== undefined) {
    const condition = expected === null ? FilterConditions.notExists() : FilterConditions.equalTo(expected);
    await kvs.transact().set(proposal.id, row, {
      entityName: ENTITIES.proposal,
      conditions: new Filter<typeof row>().and("state", condition),
    }).execute();
    return;
  }
  await kvs.entity(ENTITIES.proposal).set(proposal.id, row, { keyPolicy: "OVERRIDE" });
}

export async function getProposal(id: string) {
  const row = await kvs.entity(ENTITIES.proposal).get(keys.proposalPart(id));
  return row === undefined ? undefined : readProposal(id, row);
}

export async function getProposalByIdea(ideaId: string) {
  for await (const row of indexed(ENTITIES.proposal, "by-idea", keys.ideaPart(ideaId))) {
    return readProposal(row.key, row.value);
  }
  return undefined;
}

export async function setProposalState(id: string, next: ProposalState, expected?: ProposalState) {
  const current = await getProposal(id);
  if (!current) throw new AppError("NOT_FOUND", "Proposal not found: " + id);
  if ("needsBriefRebuild" in current) throw new AppError("VALIDATION", "Rebuild the brief before changing state");
  if (expected !== undefined && expected !== current.state) {
    throw new AppError("STATE_CONFLICT", "Proposal state changed: " + id);
  }
  const updated = { ...current, state: next, updatedAt: new Date().toISOString() };
  const row = proposalRow(updated);
  await kvs.transact().set(id, row, {
    entityName: ENTITIES.proposal,
    conditions: new Filter<typeof row>().and("state", FilterConditions.equalTo(current.state)),
  }).execute();
  return updated;
}

export const LOCK_SUPPORTED = false;

// "clear" means no matching Jira issue was found. It does not confer exclusive ownership.
export async function lockProposal(id: string, labelExists: (label: string) => Promise<boolean>) {
  keys.proposalPart(id);
  return await labelExists(id) ? "existing" : "clear";
}

async function readRecord<T>(key: KvsKey, validate: ValidateFunction<T>, matches?: (value: T) => boolean) {
  const value = await kvs.get<unknown>(key);
  if (value === undefined) return undefined;
  budget(key, value);
  const record = unwrap(key, value, validate);
  if (matches) verify(key, matches(record.payload));
  return record;
}

async function writeRecord<T>(key: KvsKey, payload: T, validate: ValidateFunction<T>,
  updatedAt = new Date().toISOString()) {
  const previous = await readRecord(key, validate);
  const record = wrap(key, payload, validate, previous?.createdAt ?? updatedAt, updatedAt);
  budget(key, record);
  await kvs.set(key, record, { keyPolicy: "OVERRIDE" });
}

export async function getProjectSettings(projectKey: string) {
  return (await readRecord(keys.projectSettingsKey(projectKey), validateProject,
    value => value.projectKey === projectKey))?.payload;
}

export function saveProjectSettings(settings: ProjectSettings) {
  return writeRecord(keys.projectSettingsKey(settings.projectKey), settings, validateProject);
}

export async function getGlobalSettings() {
  return (await readRecord(keys.globalSettingsKey(), validateGlobal))?.payload;
}

export function saveGlobalSettings(settings: GlobalSettings) {
  return writeRecord(keys.globalSettingsKey(), settings, validateGlobal);
}

export async function getScanLast(projectKey: string) {
  return (await readRecord(keys.scanLastKey(projectKey), validateTime))?.payload;
}

// Return the value replaced by this write so a competing invocation can detect
// a scan that started between its initial read and reservation.
export async function saveScanLast(projectKey: string, timestamp: string): Promise<string | void> {
  const key = keys.scanLastKey(projectKey);
  const current = await readRecord(key, validateTime);
  const record = wrap(key, timestamp, validateTime, current?.createdAt ?? timestamp, timestamp);
  budget(key, record);
  const previous = await kvs.set(key, record, { keyPolicy: "OVERRIDE", returnValue: "PREVIOUS" });
  if (previous?.value !== undefined) {
    budget(key, previous.value);
    return unwrap(key, previous.value, validateTime).payload;
  }
}

export async function getDecision(ideaId: string) {
  return (await readRecord(keys.decisionKey(ideaId), validateDecision,
    decision => decision.ideaId === ideaId))?.payload;
}

export function saveDecision(decision: IdeaDecision) {
  return writeRecord(keys.decisionKey(decision.ideaId), decision, validateDecision, decision.updatedAt);
}

export async function deleteDecision(ideaId: string) {
  await kvs.delete(keys.decisionKey(ideaId));
}

export async function getSeedProgress(projectKey: string) {
  return (await readRecord(keys.seedKey(projectKey), validateSeed,
    progress => progress.projectKey === projectKey))?.payload;
}

export function saveSeedProgress(progress: SeedProgress) {
  return writeRecord(keys.seedKey(progress.projectKey), progress, validateSeed, progress.updatedAt);
}

export async function deleteSeedProgress(projectKey: string) {
  await kvs.delete(keys.seedKey(projectKey));
}
