import type { Idea, RevivalProposal } from "../types/domain";

export type IdeaV2 = Omit<Idea, "schemaVersion"> & { schemaVersion: 2 };
export type ProposalV2 = Omit<RevivalProposal, "schemaVersion" | "brief" | "briefHash"> &
  Partial<Pick<RevivalProposal, "brief" | "briefHash">> & { schemaVersion: 2 };

export function migrateIdea(record: IdeaV2 | Idea): Idea {
  return { ...record, schemaVersion: 3 };
}

// The marker stays outside the record. Only the complete branch is writable.
export type ProposalMigration =
  | { needsBriefRebuild: false; proposal: RevivalProposal }
  | {
      needsBriefRebuild: true;
      proposal: Omit<ProposalV2, "schemaVersion"> & { schemaVersion: 3 };
    };

export function migrateProposal(record: ProposalV2 | RevivalProposal): ProposalMigration {
  const { brief, briefHash } = record;
  if (brief === undefined || briefHash === undefined) {
    return { needsBriefRebuild: true, proposal: { ...record, schemaVersion: 3 } };
  }
  return {
    needsBriefRebuild: false,
    proposal: { ...record, schemaVersion: 3, brief, briefHash },
  };
}
