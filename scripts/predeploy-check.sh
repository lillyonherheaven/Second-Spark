#!/usr/bin/env bash
# Read-only with respect to Atlassian. Run from any directory.
set -euo pipefail
cd "$(dirname "$0")/.."
ui=static/second-spark
css="$ui/src/styles/tokens.css"
ts="$ui/src/motion/tokens.ts"
before=$(git hash-object -- "$css" "$ts")
if [[ -f "$(command -v npm).cmd" ]]; then
  "$(command -v npm).cmd" run verify
else
  npm run verify
fi
git diff --exit-code -- "$css" "$ts"
# git diff alone ignores untracked files in a fresh workspace.
if [[ "$before" != "$(git hash-object -- "$css" "$ts")" ]]; then
  echo 'Generated tokens changed. Review and commit both outputs.' >&2
  exit 1
fi

ls -lh "$ui/build/assets"
(
  cd "$ui"
  node --input-type=module <<'NODE'
import { build } from "vite";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { resolve } from "node:path";

const assets = readdirSync("build/assets").map(file => "build/assets/" + file);
const total = numbers => numbers.reduce((a,b) => a + b, 0);
const gzip = data => gzipSync(data, { level: 9 }).length;
function report(name, size, kb) {
  const pass = size > 0 && size <= kb * 1000;
  console.log(name + ": " + size + " bytes / " + kb + " KB  " + (pass ? "OK" : "REVIEW"));
  if (!pass) process.exitCode = 1;
}
console.log("Second Spark budgets, decimal KB. JS uses gzip -9 per file.");
report("All JS including lazy chunks", total(assets.filter(f => f.endsWith(".js")).map(f => gzip(readFileSync(f)))), 220);
report("Fonts", total(assets.filter(f => /\.(woff2?|ttf|otf)$/i.test(f)).map(f => statSync(f).size)), 160);
const badges = "src/motion/badges/";
for (const f of readdirSync(badges).filter(f => f.endsWith(".json")).sort()) {
  report(f, statSync(badges + f).size, 8);
}

// Measure the motion entry points in memory with the project's Vite settings.
// Exclude shared React. Count tokens, GSAP, the badge and any lazy JS it imports.
const entries = ["motion/useDrawerMotion.ts", "motion/useReveal.ts", "motion/useStamp.ts", "components/LottieBadge.tsx"];
const motion = await build({
  logLevel: "error",
  build: { write: false, emptyOutDir: false, rollupOptions: {
    input: entries.map(f => resolve("src", f)),
    preserveEntrySignatures: "strict",
    external: id => /^react(-dom)?(\/|$)/.test(id),
  } },
});
const chunks = [motion].flat().flatMap(result => result.output).filter(file => file.type === "chunk");
report("Isolated motion JS", total(chunks.map(chunk => gzip(chunk.code))), 80);
NODE
)

# Report filenames and matching fragments only, never whole minified lines.
review() {
  local rc=0
  grep -rInEo --include='*.js' --include='*.ts' --include='*.tsx' --include='*.css' \
    --include='*.html' --include='*.svg' "$1" "$ui/src" "$ui/build" || rc=$?
  if [[ $rc == 1 ]]; then echo 'No matches'; elif [[ $rc != 0 ]]; then return "$rc"; fi
}
echo 'Review URL origins (a literal or namespace need not be a network request)'
review 'https?://[[:alnum:]._-]+'
echo 'Review dynamic code for iframe CSP'
review '(^|[^[:alnum:]_$])(eval[[:space:]]*\(|new[[:space:]]+Function[[:space:]]*\()'
echo 'Source color literals outside generated tokens'
rc=0
grep -rInEo --exclude='tokens.css' --exclude='*.woff2' '#([[:xdigit:]]{3,4}|[[:xdigit:]]{6}|[[:xdigit:]]{8})\b' "$ui/src" || rc=$?
if [[ $rc == 0 ]]; then echo 'Use design tokens.' >&2; exit 1; fi
if [[ $rc != 1 ]]; then exit "$rc"; fi

if grep -q '00000000-0000-0000-0000-000000000000' manifest.yml; then
  echo 'The app ID is still a placeholder. Register before deployment.' >&2
fi
if [[ -f "$(command -v forge).cmd" ]]; then
  "$(command -v forge).cmd" lint
else
  forge lint
fi
if grep -q '00000000-0000-0000-0000-000000000000' manifest.yml; then exit 1; fi
