import { LIMITS, type Idea } from "../types/domain";
import type { JiraIssue } from "../types/jira";
import { publicLabels } from "./blockers";
import { adfToBlocks } from "./extract";
import { phrases, tokenize } from "./tokenize";

export const candidateLabel = "Related by shared terms (not proof)";
export const pairLimit = 400;

type CandidateIdea = Pick<Idea, "id" | "jiraKey" | "title" | "problem" | "proposedSolution" |
  "tags" | "components" | "blockers">;

export interface Candidate {
  ideaId: Idea["id"];
  key: string;
  sharedTerms: string[];
  sharedPhrases: string[];
  label: typeof candidateLabel;
}

interface CandidateOptions {
  dormantKeys?: readonly string[];
  // Project-wide common terms, if known. A small search result is not a frequency corpus.
  frequentTerms?: ReadonlySet<string>;
}

function vocabulary(fields: string[], frequent?: ReadonlySet<string>) {
  const words = fields.map(tokenize);
  return {
    terms: new Set(words.flat().filter(term => !frequent?.has(term))),
    phrases: new Set(words.flatMap(phrases)),
  };
}

function shared(left: Set<string>, right: Set<string>) {
  return [...left].filter(term => right.has(term)).sort();
}

// One invocation covers the entire run. Only comparisons of eligible pairs consume budget.
export function generateCandidates(
  ideas: readonly CandidateIdea[], issues: readonly JiraIssue[], options: CandidateOptions = {},
): Candidate[] {
  const excluded = new Set([...ideas.map(idea => idea.jiraKey), ...(options.dormantKeys ?? [])]);
  const current = new Map<string, JiraIssue>();
  for (const issue of issues) {
    if (!issue.key || excluded.has(issue.key)) continue;
    if (issue.fields?.labels?.some(label => label.toLowerCase() === "second-spark-dormant")) continue;
    current.set(issue.key, issue);
  }
  const cache = new Map<string, ReturnType<typeof vocabulary>>();
  const results: Candidate[] = [];
  let remaining = pairLimit;
  for (const idea of ideas) {
    const source = vocabulary([
      idea.title, idea.problem, idea.proposedSolution, ...publicLabels(idea.tags), ...idea.components,
    ], options.frequentTerms);
    const blocked = new Set(idea.blockers.map(b => b.key));
    const matches: Candidate[] = [];
    for (const [key, issue] of current) {
      if (!remaining) break;
      if (blocked.has(key)) continue;
      remaining--;
      let target = cache.get(key);
      if (!target) {
        const fields = issue.fields;
        target = vocabulary([
          fields?.summary ?? "", ...adfToBlocks(fields?.description).map(block => block.text),
          ...publicLabels(fields?.labels), ...(fields?.components ?? []).map(c => c.name ?? ""),
        ], options.frequentTerms);
        cache.set(key, target);
      }
      const sharedTerms = shared(source.terms, target.terms);
      const sharedPhrases = shared(source.phrases, target.phrases);
      if (sharedTerms.length >= 2 || sharedPhrases.length) {
        matches.push({ ideaId: idea.id, key, sharedTerms, sharedPhrases, label: candidateLabel });
      }
    }
    matches.sort((a, b) => b.sharedTerms.length - a.sharedTerms.length ||
      (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
    results.push(...matches.slice(0, LIMITS.currentRelated));
    if (!remaining) break;
  }
  return results;
}
