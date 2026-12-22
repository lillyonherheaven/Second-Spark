import { createClients } from "../integrations/jira.client";
import { clearDemo, seedDemo } from "../integrations/demo-seed";
import * as store from "../storage/repository";
import type {
  ClearDemoRequest, ClearDemoResponse, SeedDemoRequest, SeedDemoResponse,
} from "../types/resolver-contracts";

function dependencies(accountId: unknown) {
  return { jira: createClients().jira, store, accountId: typeof accountId === "string" ? accountId : undefined };
}

export function seedHandler(payload: SeedDemoRequest, accountId: unknown): Promise<SeedDemoResponse> {
  return seedDemo(payload, dependencies(accountId));
}

export function clearHandler(payload: ClearDemoRequest, accountId: unknown): Promise<ClearDemoResponse> {
  return clearDemo(payload, dependencies(accountId));
}
