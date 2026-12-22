export const sectionLabels = {
  problem: ["problem", "problem statement", "background", "context", "pain point", "why"],
  solution: ["proposed solution", "proposal", "solution", "idea", "approach"],
  blockers: ["blocked by", "blockers", "dependencies", "depends on", "prerequisites"],
  rejection: ["why shelved", "reason shelved", "rejection reason", "decision", "outcome"],
} as const;

export type Role = keyof typeof sectionLabels;
export const descriptionLimit = 20_000;
export const bodyLimit = 1_000;
