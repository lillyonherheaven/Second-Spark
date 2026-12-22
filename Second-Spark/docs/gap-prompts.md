# Second Spark · gap prompts

Only partial or missing rows are included. References use the ranges in [coverage](coverage.md). Each prompt can be used independently. These are future tasks, not release authorization.

## G1

**TASK** · Finish primary-source reconciliation for Second Spark.

R0185, R0186, R0187, R1350 · B · P11 ?, H · P02 ?, 1–51 ?

**TARGET FILES**

docs/coverage.md, docs/gap-prompts.md

**CONTRACTS**

Obtain the 51-page DOC-20261219-WA0032.pdf or DOC-20261220-WA0002.pdf. Verify identity before merging aliases. Read every page in order, compare D.7, H.2, H.3 and the six pack conflicts against source, then add or correct one cited row per testable requirement. Preserve observed gaps and proof. Apply H/I amendments over v2 over v1.

**ACCEPTANCE**

Index pages 1–51 with traceable rows. Recount statuses and map all remaining gaps to standalone prompts.

**2-minute check**

Check first and last pages and the v2/H boundary against the actual PDF.

**FALLBACK / CUT**

If absent, retain unresolved page markers and report the blocked comparison. Never guess a page.

## G2

**TASK** · Align blocker evidence and G2 for Second Spark.

R0515, R0516, R0517, R0518, R0519, R0520 · B/H · P05 ?

**TARGET FILES**

src/engine/{then-now,blockers,spark-score,diff,explanations}.ts, tests/{then-now,diff,score-views,analysis}.test.ts

**CONTRACTS**

Keep observed history when nowState is unknown, exclude that blocker from B and corresponding eligible counts, and keep it visible as unavailable. Align the summary, G1 and confidence coverage. An explicit historyReadable=false must block G2 and pass even with resolutiondate. Only credit an author when the change destination identifies Done.

**ACCEPTANCE**

Test one eligible Done plus one previously open but now inaccessible blocker. Expect 1/1 and 40 points. Test unknown alone, unreadable history with a date and missing status destinations. Preserve frozen scores.

**2-minute check**

npx vitest run tests/then-now.test.ts tests/diff.test.ts tests/score-views.test.ts tests/analysis.test.ts

**FALLBACK / CUT**

Keep unknown and provenance explicit. Do not infer a person or change weights.

## G3

**TASK** · Reconcile control E for Second Spark.

R0613 · B · P06/07 ?

**TARGET FILES**

tests/fixtures/demo-field-diagnostics.ts, tests/spark-score.fixture.test.ts, docs/coverage.md

**CONTRACTS**

Document that E supplies two historical resolution signals omitted by buildSignals. Check C.6 and E against the primary source before deciding whether E also specifies a pipeline result. Exercise both paths with identical data and NOW.

**ACCEPTANCE**

Report both event sets and scores. Keep A–F unchanged. Show why supplied E is 50 and the current regenerated result is 49.

**2-minute check**

npx vitest run tests/spark-score.fixture.test.ts tests/signals.test.ts

**FALLBACK / CUT**

Stop at the discrepancy if the source is unclear. Never tune weights or fabricate events.

## G4

**TASK** · Surface unscored reviews and source chips for Second Spark.

R0940, R1052 · H/B · P06 ?, A/B/H · P16–19 ?

**TARGET FILES**

src/engine/{explanations,proposal-builder}.ts, src/resolvers/analysis.resolver.ts, static/second-spark/src/components/{DiffCard,SourceChip}.tsx, tests/{analysis,archive}.test.ts

**CONTRACTS**

Let an unscored idea with no blockers and qualifying related work reach human review through the actual analysis path. Preserve lexical suggestions separately from scored evidence. Use linked source chips with product, key, bounded title, state word and real date for related and Confluence records.

**ACCEPTANCE**

Run analysis then getIdeas(human) without injecting evaluation. Verify no score or draft eligibility. Check that a blocker-free idea without related work stays out.

**2-minute check**

npx vitest run tests/analysis.test.ts tests/archive.test.ts and inspect a long source title.

**FALLBACK / CUT**

Keep review unscored. Never turn lexical similarity into points.

## G5

**TASK** · Enforce the strict storage ceiling for Second Spark.

R0378 · A/B/H · P03/08 ?

**TARGET FILES**

src/storage/schemas.ts, tests/{schemas,repository}.test.ts

**CONTRACTS**

Reject serialized UTF-8 length greater than or equal to 240 × 1024. Measure the same complete record as the repository. Update the equality test and error wording.

**ACCEPTANCE**

Accept 245759 bytes and reject 245760 and 245761 with SCHEMA_INVALID. Include multibyte input and assert no write.

**2-minute check**

npx vitest run tests/schemas.test.ts tests/repository.test.ts

**FALLBACK / CUT**

Reject oversize writes without truncation.

## G6

**TASK** · Distinguish unavailable Confluence in breakdowns for Second Spark.

R0723 · B · P12 ?

**TARGET FILES**

src/engine/{explanations,breakdown}.ts, tests/{breakdown,analysis}.test.ts

**CONTRACTS**

For configured but unreadable Confluence explain the failure in X. Preserve the exact no-space sentence for an unconfigured space. Show a successful empty query as no matching evidence.

**ACCEPTANCE**

Test all three states including visible error rows. Preserve X, the Jira-only ceiling and all other score terms.

**2-minute check**

npx vitest run tests/breakdown.test.ts tests/analysis.test.ts

**FALLBACK / CUT**

If details are missing, say unavailable without inventing a cause.

## G7

**TASK** · Check live evidence before a new create for Second Spark.

R0779 · B/H · P13 ?

**TARGET FILES**

src/resolvers/followup.resolver.ts, tests/followup.test.ts

**CONTRACTS**

After confirmation and permission checks, compare live blocker membership from the original issue with the draft evidence. Revalidate gate-relevant facts against current records rather than relying solely on the stored evaluation. Preserve legitimate partial resolution, label adoption and recovery.

**ACCEPTANCE**

Test removal or replacement of a qualifying blocker while the old issue stays Done. Stale evidence returns EVIDENCE_CHANGED and no POST. Confirm double-click, recovery and link-only retry still pass.

**2-minute check**

npx vitest run tests/followup.test.ts

**FALLBACK / CUT**

Fail closed on unreadable evidence. Never edit the original or retry an uncertain create blindly.

## G8

**TASK** · Verify Forge registration and runtime for Second Spark.

R0001, R0002, R0003, R0004, R0005 · A/B · P01 ?

**TARGET FILES**

manifest.yml, README.md, docs/runbook.md

**CONTRACTS**

For an authorized release operator with Forge access, set the actual app ID. Run the predeploy script, forge lint and forge deploy -e development. Respect prior 26.x rejection and the 24.x then 22.x fallback only on runtime rejection. Keep frozen scopes.

**ACCEPTANCE**

Record CLI, revision, successful checks and the exact Verified runtime value only after development deploy.

**2-minute check**

Check the manifest ID and run forge lint.

**FALLBACK / CUT**

On missing credentials or authorization leave the runtime pending. Never record credentials.

## G9

**TASK** · Complete development acceptance for Second Spark.

R1329, R1330, R1331, R1332, R1333, R1334, R1335, R1336, R1337, R1338 · ? · P20/21

**TARGET FILES**

docs/runbook.md, README.md, authorized isolated Jira and Confluence development site

**CONTRACTS**

Execute sections 3–4 and the verification register. Check live layout, modules, indexes, conditional writes, response shapes, permissions, components, transitions, both link directions, privacy review, each seed duration, analysis timeout, router, CSP, Network and reduced motion.

**ACCEPTANCE**

Record redacted outcomes, 82/90 and 73/81 references, original unchanged, single issue on double click and reload, denial before creation and recovery after a link failure.

**2-minute check**

Open E.5 and check the measured timing table against the latest seed.

**FALLBACK / CUT**

Keep unreachable checks pending and the optional lock disabled. Do not substitute mocked timing.

## G10

**TASK** · Prove clean distribution for Second Spark.

R1339, R1340, R1341, R1342, R1343 · ? · P20/21

**TARGET FILES**

docs/runbook.md sections 5–6, private release record

**CONTRACTS**

After development signoff and explicit release authorization, verify production deployment, Sharing for Jira and Confluence beyond organization-only, and licensing off. Test the generated link in a fresh session with a different site administrator.

**ACCEPTANCE**

Record installation, consent, one project and space, scores, draft, confirmation, issue and link, then a Jira-only rerun. Keep the link private in release records.

**2-minute check**

Compare the test account role and revision to the production release record.

**FALLBACK / CUT**

No substitute developer-account test. Stop before sharing without authorization.

## G11

**TASK** · Complete submission evidence for Second Spark.

R1344, R1345, R1346, R1347, R1348 · ? · P20/21

**TARGET FILES**

docs/runbook.md section 7, submission checklist and release artifacts

**CONTRACTS**

Add a checklist for a publicly playable video under five minutes showing real records, the separately tested Sharing link, licensing off and accurate description. Verify the deterministic blocker model, no scoring LLM, Graph and MCP excluded.

**ACCEPTANCE**

Verify actual duration, public playback and matching tested release. Record outstanding artifacts separately.

**2-minute check**

Inspect video duration and access in a signed-out session and cross-check the link record.

**FALLBACK / CUT**

Do not publish or submit without authorization. Do not describe mocks as live records.

## G12

**TASK** · Check history for credentials for Second Spark.

R0417 · A/B/H · P03/08 ?

**TARGET FILES**

Authoritative release Git history and private audit evidence

**CONTRACTS**

Obtain the actual revision and reachable refs. Scan current files and every reachable commit for secrets, tokens and credentials without printing values. Inspect findings privately.

**ACCEPTANCE**

Record revision, nonzero commit count, scope and redacted outcomes.

**2-minute check**

Run git rev-list --all --count and git ls-files before relying on a scan.

**FALLBACK / CUT**

With zero commits keep history unverified. Do not create commits or rewrite history to satisfy this check.

## G13

**TASK** · Restore Prompt 11 settings and health contracts for Second Spark.

R0896, R0897, R0898, R0899, R0900, R0901, R0902, R0903, R0904, R0905, R0906, R0907, R0908, R0909, R0910, R0932 · B · P11 ?

**TARGET FILES**

src/index.ts, src/resolvers/{health,settings}.resolver.ts, src/engine/settings.ts, src/resolvers/analysis.resolver.ts, src/storage/repository.ts, src/types/{domain,resolver-contracts}.ts, static/second-spark/src/components/SettingsForm.tsx, tests/settings.resolver.test.ts

**CONTRACTS**

Resolve trusted context for empty getSettings and healthCheck requests. Return projectKey, separate defaults, settings or null, canEdit and accurate health including not_configured. Default source target, Task by name, Relates, Jira-only, marked true and naturalDormancyDays 180 with a 90-day inactivity floor. Implement listProjects query and explicit listSpaces access states. Validate source before calls, target membership, numeric 1–10 digit issue type and membership, symmetric links, confluence.spaceId of 1–20 digits and integer days 30–720. Preserve existing readers. Save schemaVersion 1 and updatedBy from the actor. Return ok:true or fieldErrors.

**ACCEPTANCE**

Test no settings, unavailable Task, missing scope, query filtering, admin and reader, each invalid field and persistence. Update bridge consumers together.

**2-minute check**

npx vitest run tests/settings.resolver.test.ts tests/analysis.test.ts

**FALLBACK / CUT**

Keep admin checks, access validation and frozen scopes. Never guess an issue type ID.

## G14

**TASK** · Correct feed and detail contracts safely for Second Spark.

R0911, R0912, R0913, R0914, R0915, R0916, R0917 · B · P11 ?

**TARGET FILES**

src/resolvers/ideas.resolver.ts, src/index.ts, src/types/{domain,resolver-contracts}.ts, src/engine/proposal-builder.ts, tests/ideas.resolver.test.ts

**CONTRACTS**

Rank visible passing ideas by descending score then Jira key. Reconcile created stamp precedence with Worth eligibility. Limit All dormant to dormant records including snoozes. Include chips and return breakdown:null when unevaluated. Address storage-only reads while preserving current authorization.

**ACCEPTANCE**

Test mixed order and ties, created, archived, dismissed, snoozed and unscored records. Show how restricted records stay protected with storage-only reads.

**2-minute check**

npx vitest run tests/ideas.resolver.test.ts tests/archive.test.ts

**FALLBACK / CUT**

Keep live access checks if no equivalent safe storage-only authorization exists. Document the conflict.

## G15

**TASK** · Restore missing file boundaries for Second Spark.

R0918, R0919, R0920, R0921, R0922, R1249, R1250, R1251, R1252, R1253, R1254 · B · P11 ?, ? · P20/21

**TARGET FILES**

src/index.ts, src/resolvers/{health,settings,ideas}.resolver.ts, tests/{settings,ideas}.resolver.test.ts, src/integrations/{demo-seed,response-guards}.ts, src/storage/repository.ts, src/types/domain.ts, tests/{analysis,demo-seed}.test.ts

**CONTRACTS**

Move existing Prompt 11 handlers and related tests into the named modules. Split the oversized hand-written files along existing responsibilities without changing behavior. Keep repository as sole KVS importer.

**ACCEPTANCE**

Preserve all 20 registrations, imports and suites. Cover stale evaluations and every validation error. Recheck the approximate 250-line guideline.

**2-minute check**

npx vitest run tests/settings.resolver.test.ts tests/ideas.resolver.test.ts

**FALLBACK / CUT**

Avoid unrelated refactors and preserve public exports.

## G16

**TASK** · Complete guarded Then/Now motion for Second Spark.

R1232, R1233, R1234 · I · P15 ?

**TARGET FILES**

static/second-spark/src/components/{DiffCard,BlockerLedger}.tsx, static/second-spark/src/motion/useReveal.ts, static/second-spark/src/styles/motion.css

**CONTRACTS**

Target left column content as well as its heading. Provide the outgoing decorative chip for Done crossfade. Keep hover shadow static and animate only permitted properties.

**ACCEPTANCE**

Check populated rows, 30-element ceiling, 240ms tween and 400ms sequence caps, no hidden content without motion and no tween for reduced motion.

**2-minute check**

Build with npm run build:ui and inspect data-then and data-previous-chip markup against selectors.

**FALLBACK / CUT**

Prefer visible static content over an unsafe animation. Keep the Lottie cut.

