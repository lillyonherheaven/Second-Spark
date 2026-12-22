import { plainText } from "./normalize";

const stop = new Set(
  "a an and are as at be been by can for from has have in is it of on or our that the their this to was we were will with you your".split(" "),
);

// Protect common acronyms ending in s even when input has already been folded.
const acronyms = new Set(["https", "saas", "paas", "iaas", "k8s", "cors", "devops", "saml", "dns"]);

export function tokenize(input: string): string[] {
  const terms = plainText(input).match(/[\p{L}\p{N}]+/gu) ?? [];
  const tokens: string[] = [];
  for (const word of terms) {
    const term = word.toLowerCase();
    if (stop.has(term) && word !== "IT") continue;
    const acronym = acronyms.has(term) || /^[A-Z]{2,}$/.test(word);
    tokens.push(!acronym && /^\p{L}{3,}s$/u.test(term) ? term.slice(0, -1) : term);
  }
  return tokens;
}

export function phrases(tokens: readonly string[]): string[] {
  return tokens.slice(1).map((word, i) => tokens[i] + " " + word);
}

export function dropFrequent(docs: readonly (readonly string[])[], threshold = 0.5): string[][] {
  const counts = new Map<string, number>();
  for (const doc of docs) {
    for (const term of new Set(doc)) counts.set(term, (counts.get(term) ?? 0) + 1);
  }
  return docs.map(doc => doc.filter(term => (counts.get(term) ?? 0) <= docs.length * threshold));
}
