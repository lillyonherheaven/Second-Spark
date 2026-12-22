# Second Spark · repository audit

**Source limitation · 0 of 51 PDF pages inspected.** The supplied second-spark-prompt-pack.md is a derivative of the spec, with 21 prompts and a shared checklist. Neither PDF alias was available in the checkout, attachments, accessible local searches or connected Drive results. The email connector required reauthentication. The pack has a section matrix but no per-requirement pagination. This report covers the available contracts and explicit audit probes. A PDF-only requirement could be absent. No PDF coverage percentage can be inferred.

**Reading the page column.** Approximate ranges come from the request and the pack matrix. A = v1 pp. 1–17, B = v2 pp. 18–36, H ≈ pp. 37–47, I ≈ pp. 47–51. A slash joins possible source bands. Every “?” means exact page unverified. Preamble and checklist items without a clear band use ?. P followed by two digits identifies a prompt. The pack gives H and I priority where they amend v2, then v2 over v1.

Done requires implementation plus a test or a documented inspection/manual check below. Documentation rows check presence of instructions. A documented check does not establish live success. Partial includes conflicting behavior and unexecuted external verification with a procedure. Missing means the artifact, field or evidence was absent. Out-of-scope means an authorized cut. Counts describe rows, including individual fields and separate integration checks, and do not measure effort.

## Summary

| Area | done | partial | missing | out-of-scope |
|---|---:|---:|---:|---:|
| Project and manifest | 88 | 5 | 0 | 0 |
| Shared symbols | 91 | 3 | 0 | 0 |
| Schemas and storage | 227 | 2 | 0 | 1 |
| D.1 · Extraction | 78 | 0 | 0 | 0 |
| C.2 · Provenance | 19 | 6 | 0 | 0 |
| Candidates and signals | 28 | 0 | 0 | 0 |
| Scoring and fixtures | 64 | 1 | 0 | 0 |
| Atlassian clients | 77 | 0 | 0 | 0 |
| D.3 · Analysis | 32 | 1 | 0 | 0 |
| D.5 · Proposals and follow-up | 84 | 1 | 0 | 0 |
| H.3 · Decisions | 20 | 0 | 0 | 0 |
| E.2 · Demo | 56 | 0 | 0 | 0 |
| D.4 and D.7 · Prompt 11 | 21 | 18 | 10 | 0 |
| H.1–H.5 · View models | 47 | 1 | 0 | 0 |
| D.8 and H · Custom UI | 132 | 1 | 0 | 0 |
| I.1 · Tokens | 89 | 0 | 0 | 0 |
| I.2–I.6 · Motion | 35 | 3 | 0 | 7 |
| Preamble and delivery | 75 | 22 | 4 | 0 |
| Source coverage | 0 | 0 | 1 | 0 |
| **Total 1350** | 1263 | 64 | 15 | 8 |

[All open items](#open-items) · [Standalone prompts](gap-prompts.md) · [Evidence table](#coverage-table) · [Offline limitations](#offline-limitations)

## Verification evidence

- **V** · On the working tree, Git Bash ran scripts/predeploy-check.sh including npm run verify. Tokens, root and UI type checks, 214 tests across 31 files and the Vite build passed. Both generated token files retained their hashes. Four smoke tests used mocks. Budget results are in the delivery table. The script exited 1. A separate forge lint returned exit 1, “Not logged in”, CLI 12.22.0 on local Node 20.18.0 with unsupported Node and old CLI warnings. No login, deployment or live writes.
- **M1** · Compare manifest.yml with the frozen checklist, count modules, scopes, attributes and partitions, follow main to the built index and handler, and compare scripts, dependencies, lockfiles, ignored directories and compiler options against P01. The extra ranges are recorded in README B.6. The existing installs built. A fresh install was not repeated.
- **M2** · Literal searches of the working tree, including untracked source, against all 108 backtick entries of the final checklist. Split grouped labels into individual names, resolve paths and substituted IDs, and compare regexes directly. Cross-check resolver.define with ResolverContracts and endpoint calls. All 20 have matching names. Verify excluded paths absent. Only repository.ts imports @forge/kvs. Search engine for Date.now, new Date() without arguments, random, Forge and I/O imports. Check integration boundaries, shared wire optionals and any. Count non-generated TS lines. Scan for common key/token prefixes, private key headers and assigned secret literals. No such indicators were found in the inspected text. This is a limited scan. git rev-list --all --count and git ls-files both returned zero.
- **M3** · Walk four Draft-7 schemas recursively for closed objects, required lists, timestamp regexes and string/array limits. Compare named domain fields with schema properties, optionality and the v3 brief conditional. Inspect repository wrap, unwrap, migration, budget, key construction and listing error handling. Envelope payload is validated separately.
- **M4** · Compare every label with extract.config, follow section parsing, clipping, inward-link priority, reserved-prefix filtering and fallback branches. Trace score terms and inspect the comparisons at 59/60 and 74/75. Compare gates with the counterexamples below.
- **M5** · Trace each named route through validation, asUser, transport kind, checks on failure and caller behavior. Compare statuses and response shapes with P09/P11/P13. Compare seed labels, titles and transition order with runbook E.2. Check the exact query and order of permissions, claim, POST and link. Use the cited mock suites for positive and negative paths.
- **M6** · Source inspection and repeatable UI check. Open each tab by keyboard, verify list metadata, unavailable and empty cases, click a source and compare key and date with its record. Use a missing timestamp and expect no timeline event. Check 719 and 720 px. Focus the score, activate it, cycle Tab and Shift+Tab, close with Escape and expect the trigger focused. Compare all five rows and gate text. Dismiss via each radio, snooze, undo within eight seconds and restore after expiry. Repeat with a denied source and 429. Check source rendering, SVG and CSS for forbidden patterns. Live interaction remains pending.
- **M7** · Compare admin and reader forms, invalid 29/721 and valid 30/720 days, missing links and denied space access. Check dirty state and field errors. Confirm demo with matching key and resume a failed step. Preview summary, assignee and destination, cancel, then double click in an isolated project. Verify one key, nonfatal link error and link-only recovery. Check every error label against errors.ts. Live steps require a test site.
- **M8** · Compare the DNA values with P14 and generated artifacts. Inspect all hook guards, DOM selectors, reserve/release and CSS properties. Longest archive entrance is 200 + 6×30 = 380 ms, eight right rows take 180 + 7×30 = 390 ms and five bars take 220 + 4×30 = 340 ms. With reduced motion or disabled hooks, verify no tween, immediate close and static badges. Live iframe results remain open.
- **M9** · Compare README and the seven runbook sections to P20–21, including script commands, the testing account, timestamps, measurements and submission evidence. No live results inferred from instructions.

## Reproduced edge cases

The following were isolated, in-memory TypeScript probes using tests/fixtures/demo-field-diagnostics.ts, without source changes.

1. **P1** · Copy demo.idea. For DEMO-3 use classifyBlocker with unknown status and a new-category snapshot captured at shelving. Clear its resolution time. blockerCounts gives one resolved of one eligible plus one unknown. sparkScore gives B=.5 (20 points) and buildDiffCard says “1 of 2”. isProvable ignores current availability.
2. **P2** · Pass demo with idea.historyReadable=false to sparkScore. G2 stays true. blockerCounts with historyReadable=false and the shelf date also gives g2Eligible=true. Analysis explicitly resets G2 and pass. The normal analysis result is protected.
3. **P3** · Score supplied cases A–E, then replace each signals array with buildSignals using its own idea, related work, pages and NOW. Results 90/82/62/21/50 become 90/82/62/21/49. E injects pre-parking resolutions that the pipeline removes. The frozen score fixture itself passes.
4. **P4** · assertUnder240KiB on 245,760 ASCII bytes returned normally. tests/schemas.test.ts:67–69 accepts equality.
5. **P5** · Feed buildBlockers a Done issue without a resolution date and a dated status change with author but no to or toString. It assigns that author without a confirmed destination.
6. **P6** · Remove evaluation and blockers from the demo, supply relatedCandidates with the DEMO-4 reference. stampFor returns undefined. The archive test keeps a synthetic evaluation. Separately, explainComponent for X with configured=true and available=false returned “no Confluence space configured”.

## Conflicts and decisions

| Source | Conflict | Audit decision |
|---|---|---|
| Pack 1 | Old candidate, similarity and strength filenames | Use candidates, signals and momentum. Obsolete files absent. |
| Pack 2 | Removed signal schema versus stored signals | Require the inline schema under Idea evaluation. |
| Pack 3 | Global scan time versus v2 per-project | Require the scoped key and 60-second interval. |
| Pack 4 | v1 Rovo versus stretch exclusion | Keep it out. |
| Pack 5 | Files specified only in prose | Verified breakdown, diff, freshness, visibility, brief, decision, demo resolver and demo seed files. |
| Pack 6 | Runtime, layout and index syntax tentative | Treat 24.x, blank and added ranges as provisional until authenticated validation. |
| P05/P06/P12 | Unknown current status versus historical proof, fallback date versus G2 | Keep provenance, exclude unreadable current blockers from B and prevent G2 on unreadable history. |
| P07 versus P05 | E supplies earlier resolutions | Retain the frozen formula. Separate supplied-input and regenerated results pending source reconciliation. |
| P09/P12/P13 | Search POST retries versus no POST retry | Safe search is configurable. Analysis and follow-up disable it. Only link 429 has the explicit single retry. |
| P11 versus live access | Storage-only feed/detail versus current Jira permission filtering | Flag deviation. Preserve access safety pending an authorized equivalent. |
| P11/P12 | 180 default versus 90 days inactivity | Default 180, floor 90 for unmarked ideas. These are distinct. |
| P13/P20 | Missing Link permission before versus after create | Denial at preflight writes nothing. Simulate revocation after preflight to test recovery. |
| P15 | Eight starts 30 ms apart plus 200 ms exceeds 400 ms | Last two cards share a slot. Honor the documented player cut and retain SVG/JSON checks. |
| P21 checklist | 20 histories and ten displayed have abbreviated scope | P12 limits blocker histories separately from idea histories. P05 caps suggestions per idea. Confirm exact text with PDF. |
| P06/P12 | No score without blockers versus human review | Allow unscored review independently of evaluation. |
| P06/P12 | Fixed Jira-only text versus unavailable integration | Apply the no-space wording only when actually unconfigured. |

These decisions cover the supplied pack. PDF-only conflicts remain unknown.

## Open items

### [G1 · Finish primary-source reconciliation](gap-prompts.md#g1)

- **R0185 partial** · B · P11 ? · Exact D.7 settings and seed fields remain provisional
- **R0186 partial** · H · P02 ? · Exact H.2 brief subfields remain provisional
- **R0187 partial** · H · P02 ? · Exact H.3 decision subfields remain provisional
- **R1350 missing** · 1–51 ? · Reconcile all 51 PDF pages including original conflict language, exact page citations and requirements absent from the pack

### [G2 · Align blocker evidence and G2](gap-prompts.md#g2)

- **R0515 partial** · B/H · P05 ? · Attribute resolvedBy only to the supplied status-to-Done author. A status item without a destination is accepted
- **R0516 partial** · B/H · P05 ? · Exclude unknown current state from B denominator after an open snapshot
- **R0517 partial** · B/H · P05 ? · Diff countsTowardScore excludes unavailable current status
- **R0518 partial** · B/H · P05 ? · Blocker summary counts only eligible blockers when a previously observed record becomes unreadable
- **R0519 partial** · B/H · P05 ? · G1 cannot rely on the only currently unreadable blocker
- **R0520 partial** · B/H · P05 ? · Unreadable history always prevents G2. Analysis enforces this but pure helpers with a fallback date do not

### [G3 · Reconcile control E](gap-prompts.md#g3)

- **R0613 partial** · B · P06/07 ? · Case E input reconciliation. Supplied signals yield 50, regenerated signals yield 49. Confirm fixture versus pipeline scope without tuning

### [G4 · Surface unscored reviews and source chips](gap-prompts.md#g4)

- **R0940 partial** · H/B · P06 ? · Blocker-free idea with related work must reach Needs a human. Analysis skips evaluation but the predicate requires evaluation.currentRelated
- **R1052 partial** · A/B/H · P16–19 ? · Confluence and related source chips. DiffCard uses bare RecordLink entries without the shared glyph, 32-character limit or state word

### [G5 · Enforce the strict storage ceiling](gap-prompts.md#g5)

- **R0378 partial** · A/B/H · P03/08 ? · Strictly below 240 KiB. Exactly 245,760 bytes is accepted and the test expects acceptance

### [G6 · Distinguish unavailable Confluence in breakdowns](gap-prompts.md#g6)

- **R0723 partial** · B · P12 ? · Configured but unavailable Confluence must stay distinct from an unconfigured space in X text. Both currently say no space configured

### [G7 · Check live evidence before a new create](gap-prompts.md#g7)

- **R0779 partial** · B/H · P13 ? · Reverify current blocker membership and passing gates before create. The original is fetched but only stored blocker keys are checked and prior signal, work and page inputs are reused

### [G8 · Verify Forge registration and runtime](gap-prompts.md#g8)

- **R0001 partial** · A/B · P01 ? · Registered Forge app ID replaces the all-zero placeholder
- **R0002 partial** · A/B · P01 ? · Verified runtime records an accepted runtime. README says pending
- **R0003 partial** · A/B · P01 ? · Development deploy confirms the 26 → 24 → 22 runtime fallback. Local selection is nodejs24.x
- **R0004 partial** · A/B · P01 ? · forge lint succeeds. CLI 12.22.0 returned Not logged in
- **R0005 partial** · A/B · P01 ? · Full predeploy check exits zero. Lint blocked the final step

### [G9 · Complete development acceptance](gap-prompts.md#g9)

- **R1329 partial** · ? · P20/21 · Verify live Jira and Confluence development installs
- **R1330 partial** · ? · P20/21 · Check layout and routing on both hosts
- **R1331 partial** · ? · P20/21 · Provision entities, indexes, snapshots and conditional writes
- **R1332 partial** · ? · P20/21 · Validate response shapes against live services
- **R1333 partial** · ? · P20/21 · Verify first component, transition screens and link direction
- **R1334 partial** · ? · P20/21 · Measure live seed time and resolver timeouts
- **R1335 partial** · ? · P20/21 · Run live E.5 including duplicate and recovery cases
- **R1336 partial** · ? · P20/21 · Verify router.open and fallback anchor
- **R1337 partial** · ? · P20/21 · Live iframe CSP, reduced motion and no external requests
- **R1338 partial** · ? · P20/21 · Review actual display-name handling before sharing

### [G10 · Prove clean distribution](gap-prompts.md#g10)

- **R1339 partial** · ? · P20/21 · Production deployed
- **R1340 partial** · ? · P20/21 · Sharing enabled for both products beyond organization
- **R1341 partial** · ? · P20/21 · No app licensing verified
- **R1342 partial** · ? · P20/21 · Working installation link
- **R1343 partial** · ? · P20/21 · Separate site-admin clean-install test including Jira-only rerun

### [G11 · Complete submission evidence](gap-prompts.md#g11)

- **R1344 missing** · ? · P20/21 · Submission checklist for a public video
- **R1345 missing** · ? · P20/21 · Duration under five minutes
- **R1346 missing** · ? · P20/21 · Show real records in video
- **R1347 missing** · ? · P20/21 · Public playable video evidence
- **R1348 partial** · ? · P20/21 · Verify final submission description claims and tested link together

### [G12 · Check history for credentials](gap-prompts.md#g12)

- **R0417 partial** · A/B/H · P03/08 ? · Check credentials throughout Git history. Zero commits and zero tracked files in this checkout

### [G13 · Restore Prompt 11 settings and health contracts](gap-prompts.md#g13)

- **R0896 partial** · B · P11 ? · healthCheck omits projectKey
- **R0897 partial** · B · P11 ? · Health lacks not_configured state
- **R0898 partial** · B · P11 ? · getSettings requires a payload projectKey instead of accepting context alone
- **R0899 partial** · B · P11 ? · getSettings lacks separate defaults and top-level projectKey
- **R0900 partial** · B · P11 ? · Default issue type named Task is not resolved
- **R0901 partial** · B · P11 ? · Default dormancy 180 days. Both settings and analysis use 90
- **R0902 partial** · B · P11 ? · saveSettings success omits ok:true
- **R0903 partial** · B · P11 ? · Target project membership in listProjects is not checked
- **R0904 partial** · B · P11 ? · Issue type ID must be 1–10 digits. Current limit is 128
- **R0905 partial** · B · P11 ? · listProjects ignores query
- **R0906 partial** · B · P11 ? · listSpaces does not normalize not_installed and no_scope in its direct contract
- **R0907 missing** · B · P11 ? · ProjectSettings schemaVersion 1
- **R0908 missing** · B · P11 ? · Store updatedBy from verified actor
- **R0909 missing** · B · P11 ? · Use naturalDormancyDays in settings contract
- **R0910 missing** · B · P11 ? · Support confluence.spaceId settings shape
- **R0932 partial** · B · P11 ? · Validate the source key as a field before permission lookup and return fieldErrors for invalid keys

### [G14 · Correct feed and detail contracts safely](gap-prompts.md#g14)

- **R0911 partial** · B · P11 ? · Rank Worth by descending score then key. No sort before return
- **R0912 partial** · B · P11 ? · Worth uses stamp equality instead of pass and visible for created records
- **R0913 partial** · B · P11 ? · All dormant lacks a dormant-status predicate
- **R0914 partial** · B · P11 ? · Non-evaluated detail should return breakdown null. Value is undefined
- **R0915 partial** · B · P11 ? · Storage-only getIdeas currently runs Jira searches for visibility
- **R0916 partial** · B · P11 ? · Storage-only getIdeaDetail currently reads live Jira for access
- **R0917 missing** · B · P11 ? · IdeaListItem chips absent

### [G15 · Restore missing file boundaries](gap-prompts.md#g15)

- **R0918 missing** · B · P11 ? · src/resolvers/health.resolver.ts absent. Related logic or tests exist elsewhere
- **R0919 missing** · B · P11 ? · src/resolvers/settings.resolver.ts absent. Related logic or tests exist elsewhere
- **R0920 missing** · B · P11 ? · src/resolvers/ideas.resolver.ts absent. Related logic or tests exist elsewhere
- **R0921 missing** · B · P11 ? · tests/settings.resolver.test.ts absent. Related logic or tests exist elsewhere
- **R0922 missing** · B · P11 ? · tests/ideas.resolver.test.ts absent. Related logic or tests exist elsewhere
- **R1249 partial** · ? · P20/21 · Approximate 250-line split guideline. src/integrations/demo-seed.ts has 312 lines
- **R1250 partial** · ? · P20/21 · Approximate 250-line split guideline. src/integrations/response-guards.ts has 263 lines
- **R1251 partial** · ? · P20/21 · Approximate 250-line split guideline. src/storage/repository.ts has 415 lines
- **R1252 partial** · ? · P20/21 · Approximate 250-line split guideline. src/types/domain.ts has 341 lines
- **R1253 partial** · ? · P20/21 · Approximate 250-line split guideline. tests/analysis.test.ts has 351 lines
- **R1254 partial** · ? · P20/21 · Approximate 250-line split guideline. tests/demo-seed.test.ts has 340 lines

### [G16 · Complete guarded Then/Now motion](gap-prompts.md#g16)

- **R1232 partial** · I · P15 ? · Left column fade targets only heading
- **R1233 partial** · I · P15 ? · Done crossfade lacks outgoing data-previous-chip
- **R1234 partial** · I · P15 ? · Animation restricted to transform, opacity and stroke offset. Hover also transitions box-shadow

## Coverage table

### Project and manifest

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| A/B · P01 ? | R0001 · Registered Forge app ID replaces the all-zero placeholder | `manifest.yml:2` `README.md:5-7` · `docs/runbook.md:5-39` · [G8](gap-prompts.md#g8) | partial |
| A/B · P01 ? | R0002 · Verified runtime records an accepted runtime. README says pending | `manifest.yml:2` `README.md:5-7` · `docs/runbook.md:5-39` · [G8](gap-prompts.md#g8) | partial |
| A/B · P01 ? | R0003 · Development deploy confirms the 26 → 24 → 22 runtime fallback. Local selection is nodejs24.x | `manifest.yml:2` `README.md:5-7` · `docs/runbook.md:5-39` · [G8](gap-prompts.md#g8) | partial |
| A/B · P01 ? | R0004 · forge lint succeeds. CLI 12.22.0 returned Not logged in | `manifest.yml:2` `README.md:5-7` · `docs/runbook.md:5-39` · [G8](gap-prompts.md#g8) | partial |
| A/B · P01 ? | R0005 · Full predeploy check exits zero. Lint blocked the final step | `manifest.yml:2` `README.md:5-7` · `docs/runbook.md:5-39` · [G8](gap-prompts.md#g8) | partial |
| A/B · P01 ? | R0006 · REPLACE-WITH-FORGE-APP-ID comment | `manifest.yml:2-10` · `M1` | done |
| A/B · P01 ? | R0007 · Node runtime memory 512 MB | `manifest.yml:2-10` · `M1` | done |
| A/B · P01 ? | R0008 · Jira required | `manifest.yml:2-10` · `M1` | done |
| A/B · P01 ? | R0009 · Confluence optional | `manifest.yml:2-10` · `M1` | done |
| A/B · P01 ? | R0010 · jira:projectPage key second-spark-project-page | `manifest.yml:48-68` `src/index.ts:169-196` · `M1` | done |
| A/B · P01 ? | R0011 · Title Second Spark | `manifest.yml:48-68` `src/index.ts:169-196` · `M1` | done |
| A/B · P01 ? | R0012 · Jira layout blank declared | `manifest.yml:48-68` `src/index.ts:169-196` · `M1` | done |
| A/B · P01 ? | R0013 · confluence:globalPage key second-spark-global-page | `manifest.yml:48-68` `src/index.ts:169-196` · `M1` | done |
| A/B · P01 ? | R0014 · Confluence route second-spark | `manifest.yml:48-68` `src/index.ts:169-196` · `M1` | done |
| A/B · P01 ? | R0015 · Both pages reference resource main | `manifest.yml:48-68` `src/index.ts:169-196` · `M1` | done |
| A/B · P01 ? | R0016 · Both use resolver function resolver | `manifest.yml:48-68` `src/index.ts:169-196` · `M1` | done |
| A/B · P01 ? | R0017 · Function handler index.handler | `manifest.yml:48-68` `src/index.ts:169-196` · `M1` | done |
| A/B · P01 ? | R0018 · Resource main at static/second-spark/build | `manifest.yml:48-68` `src/index.ts:169-196` · `M1` | done |
| A/B · P01 ? | R0019 · Entity second-spark-idea | `manifest.yml:13-25` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0020 · idea.projectKey string | `manifest.yml:13-25` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0021 · idea.status string | `manifest.yml:13-25` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0022 · idea.updatedAt string | `manifest.yml:13-25` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0023 · idea.payload type any | `manifest.yml:13-25` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0024 · by-project partitions projectKey and ranges updatedAt | `manifest.yml:13-25` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0025 · by-status partitions status (required range updatedAt) | `manifest.yml:13-25` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0026 · Entity second-spark-snapshot | `manifest.yml:26-34` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0027 · snapshot.ideaId string | `manifest.yml:26-34` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0028 · snapshot.capturedAt string | `manifest.yml:26-34` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0029 · snapshot.payload type any | `manifest.yml:26-34` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0030 · snapshot by-idea partitions ideaId and ranges capturedAt | `manifest.yml:26-34` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0031 · Entity second-spark-proposal | `manifest.yml:35-47` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0032 · proposal.ideaId string | `manifest.yml:35-47` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0033 · proposal.state string | `manifest.yml:35-47` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0034 · proposal.createdAt string | `manifest.yml:35-47` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0035 · proposal.payload type any | `manifest.yml:35-47` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0036 · proposal by-idea partitions ideaId and ranges createdAt | `manifest.yml:35-47` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0037 · by-state partitions state (required range createdAt) | `manifest.yml:35-47` `src/types/domain.ts:322-326` `src/storage/repository.ts` · `tests/repository.test.ts` `M1` | done |
| A/B · P01 ? | R0038 · Exactly five permissions scopes | `manifest.yml:69-76` `src/types/domain.ts:335-341` · `M1` | done |
| A/B · P01 ? | R0039 · Scope storage:app | `manifest.yml:69-76` `src/types/domain.ts:335-341` · `M1` | done |
| A/B · P01 ? | R0040 · Scope read:jira-work | `manifest.yml:69-76` `src/types/domain.ts:335-341` · `M1` | done |
| A/B · P01 ? | R0041 · Scope write:jira-work | `manifest.yml:69-76` `src/types/domain.ts:335-341` · `M1` | done |
| A/B · P01 ? | R0042 · Scope read:page:confluence | `manifest.yml:69-76` `src/types/domain.ts:335-341` · `M1` | done |
| A/B · P01 ? | R0043 · Scope read:space:confluence | `manifest.yml:69-76` `src/types/domain.ts:335-341` · `M1` | done |
| A/B · P01 ? | R0044 · No Rovo | `manifest.yml` `package.json` `static/second-spark/package.json` · `M1` `M2` | done |
| A/B · P01 ? | R0045 · No action module | `manifest.yml` `package.json` `static/second-spark/package.json` · `M1` `M2` | done |
| A/B · P01 ? | R0046 · No triggers | `manifest.yml` `package.json` `static/second-spark/package.json` · `M1` `M2` | done |
| A/B · P01 ? | R0047 · No panel module | `manifest.yml` `package.json` `static/second-spark/package.json` · `M1` `M2` | done |
| A/B · P01 ? | R0048 · No content action | `manifest.yml` `package.json` `static/second-spark/package.json` · `M1` `M2` | done |
| A/B · P01 ? | R0049 · No additional modules | `manifest.yml` `package.json` `static/second-spark/package.json` · `M1` `M2` | done |
| A/B · P01 ? | R0050 · No Graph integration | `manifest.yml` `package.json` `static/second-spark/package.json` · `M1` `M2` | done |
| A/B · P01 ? | R0051 · No MCP integration | `manifest.yml` `package.json` `static/second-spark/package.json` · `M1` `M2` | done |
| A/B · P01 ? | R0052 · No dark theme | `manifest.yml` `package.json` `static/second-spark/package.json` · `M1` `M2` | done |
| A/B · P01 ? | R0053 · No LLM in scoring | `manifest.yml` `package.json` `static/second-spark/package.json` · `M1` `M2` | done |
| A/B · P01 ? | R0054 · Root dependency set only | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0055 · UI dependency set only, after player cut | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0056 · npm run typecheck = tsc --noEmit | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0057 · npm run test = vitest run | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0058 · npm run tokens = node scripts/build-tokens.mjs | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0059 · npm run build:ui = npm --prefix static/second-spark run build | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0060 · npm run verify = npm run tokens && npm run typecheck && npm test && npm run build:ui | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0061 · package.json dependencies includes @forge/api | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0062 · package.json dependencies includes @forge/kvs | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0063 · package.json dependencies includes @forge/resolver | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0064 · package.json devDependencies includes typescript | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0065 · package.json devDependencies includes vitest | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0066 · package.json devDependencies includes ajv | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0067 · static/second-spark/package.json dependencies includes @forge/bridge | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0068 · static/second-spark/package.json dependencies includes @gsap/react | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0069 · static/second-spark/package.json dependencies includes gsap | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0070 · static/second-spark/package.json dependencies includes react | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0071 · static/second-spark/package.json dependencies includes react-dom | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0072 · static/second-spark/package.json devDependencies includes @types/react | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0073 · static/second-spark/package.json devDependencies includes @types/react-dom | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0074 · static/second-spark/package.json devDependencies includes @vitejs/plugin-react | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0075 · static/second-spark/package.json devDependencies includes typescript | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0076 · static/second-spark/package.json devDependencies includes vite | `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0077 · Strict TypeScript | `tsconfig.json` `static/second-spark/tsconfig.json` `vitest.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0078 · ES2022 target | `tsconfig.json` `static/second-spark/tsconfig.json` `vitest.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0079 · Bundler module resolution | `tsconfig.json` `static/second-spark/tsconfig.json` `vitest.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0080 · noEmit | `tsconfig.json` `static/second-spark/tsconfig.json` `vitest.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0081 · Vitest configuration | `tsconfig.json` `static/second-spark/tsconfig.json` `vitest.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0082 · Root typecheck has config and tests as inputs even if src is empty | `tsconfig.json` `static/second-spark/tsconfig.json` `vitest.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0083 · React plugin | `static/second-spark/vite.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0084 · Relative ./ base | `static/second-spark/vite.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0085 · Build directory build | `static/second-spark/vite.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0086 · emptyOutDir true | `static/second-spark/vite.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0087 · sourcemap false | `static/second-spark/vite.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0088 · esbuild minifier | `static/second-spark/vite.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0089 · CSS splitting enabled | `static/second-spark/vite.config.ts` · `V` `M1` | done |
| A/B · P01 ? | R0090 · Root npm install procedure with lockfile | `README.md:17-38` `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0091 · UI npm install procedure with lockfile | `README.md:17-38` `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0092 · Custom UI index.html entry | `README.md:17-38` `package.json` `static/second-spark/package.json` · `M1` `V` | done |
| A/B · P01 ? | R0093 · Ignore dependencies and build artifacts | `README.md:17-38` `package.json` `static/second-spark/package.json` · `M1` `V` | done |

### Shared symbols

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| B/H · P02 ? | R0094 · Exactly 20 distinct registrations | `src/index.ts:169-196` `src/types/resolver-contracts.ts:119-144` `static/second-spark/src/bridge/invoke.ts:52-75` · `M2` `tests/smoke/resolvers.smoke.test.ts` `tests/smoke/flow.smoke.test.ts` | done |
| B/H · P02 ? | R0095 · handler exported via resolver.getDefinitions() | `src/index.ts:169-196` `src/types/resolver-contracts.ts:119-144` `static/second-spark/src/bridge/invoke.ts:52-75` · `M2` `tests/smoke/resolvers.smoke.test.ts` `tests/smoke/flow.smoke.test.ts` | done |
| B/H · P02 ? | R0096 · Bridge uses shared request and result types | `src/index.ts:169-196` `src/types/resolver-contracts.ts:119-144` `static/second-spark/src/bridge/invoke.ts:52-75` · `M2` `tests/smoke/resolvers.smoke.test.ts` `tests/smoke/flow.smoke.test.ts` | done |
| B/H · P02 ? | R0097 · healthCheck registered, typed and exposed by the bridge | `src/index.ts:170` `src/types/resolver-contracts.ts:120` `static/second-spark/src/bridge/invoke.ts:55` · `M2` `V` | done |
| B/H · P02 ? | R0098 · getSettings registered, typed and exposed by the bridge | `src/index.ts:171` `src/types/resolver-contracts.ts:126` `static/second-spark/src/bridge/invoke.ts:56` · `M2` `V` | done |
| B/H · P02 ? | R0099 · saveSettings registered, typed and exposed by the bridge | `src/index.ts:172` `src/types/resolver-contracts.ts:127` `static/second-spark/src/bridge/invoke.ts:57` · `M2` `V` | done |
| B/H · P02 ? | R0100 · listProjects registered, typed and exposed by the bridge | `src/index.ts:173` `src/types/resolver-contracts.ts:137` `static/second-spark/src/bridge/invoke.ts:58` · `M2` `V` | done |
| B/H · P02 ? | R0101 · listIssueTypes registered, typed and exposed by the bridge | `src/index.ts:174` `src/types/resolver-contracts.ts:136` `static/second-spark/src/bridge/invoke.ts:59` · `M2` `V` | done |
| B/H · P02 ? | R0102 · listLinkTypes registered, typed and exposed by the bridge | `src/index.ts:175` `src/types/resolver-contracts.ts:138` `static/second-spark/src/bridge/invoke.ts:60` · `M2` `V` | done |
| B/H · P02 ? | R0103 · listSpaces registered, typed and exposed by the bridge | `src/index.ts:176` `src/types/resolver-contracts.ts:139` `static/second-spark/src/bridge/invoke.ts:61` · `M2` `V` | done |
| B/H · P02 ? | R0104 · runAnalysis registered, typed and exposed by the bridge | `src/index.ts:177` `src/types/resolver-contracts.ts:128` `static/second-spark/src/bridge/invoke.ts:62` · `M2` `V` | done |
| B/H · P02 ? | R0105 · getIdeas registered, typed and exposed by the bridge | `src/index.ts:178` `src/types/resolver-contracts.ts:121` `static/second-spark/src/bridge/invoke.ts:63` · `M2` `V` | done |
| B/H · P02 ? | R0106 · getIdeaDetail registered, typed and exposed by the bridge | `src/index.ts:179` `src/types/resolver-contracts.ts:122` `static/second-spark/src/bridge/invoke.ts:64` · `M2` `V` | done |
| B/H · P02 ? | R0107 · createProposal registered, typed and exposed by the bridge | `src/index.ts:180` `src/types/resolver-contracts.ts:133` `static/second-spark/src/bridge/invoke.ts:65` · `M2` `V` | done |
| B/H · P02 ? | R0108 · updateBriefNextStep registered, typed and exposed by the bridge | `src/index.ts:181` `src/types/resolver-contracts.ts:124` `static/second-spark/src/bridge/invoke.ts:66` · `M2` `V` | done |
| B/H · P02 ? | R0109 · dismissProposal registered, typed and exposed by the bridge | `src/index.ts:186` `src/types/resolver-contracts.ts:134` `static/second-spark/src/bridge/invoke.ts:67` · `M2` `V` | done |
| B/H · P02 ? | R0110 · dismissIdea registered, typed and exposed by the bridge | `src/index.ts:187` `src/types/resolver-contracts.ts:130` `static/second-spark/src/bridge/invoke.ts:68` · `M2` `V` | done |
| B/H · P02 ? | R0111 · snoozeIdea registered, typed and exposed by the bridge | `src/index.ts:188` `src/types/resolver-contracts.ts:131` `static/second-spark/src/bridge/invoke.ts:69` · `M2` `V` | done |
| B/H · P02 ? | R0112 · restoreIdea registered, typed and exposed by the bridge | `src/index.ts:189` `src/types/resolver-contracts.ts:132` `static/second-spark/src/bridge/invoke.ts:70` · `M2` `V` | done |
| B/H · P02 ? | R0113 · createFollowUp registered, typed and exposed by the bridge | `src/index.ts:190` `src/types/resolver-contracts.ts:123` `static/second-spark/src/bridge/invoke.ts:71` · `M2` `V` | done |
| B/H · P02 ? | R0114 · retryFollowUpLink registered, typed and exposed by the bridge | `src/index.ts:192` `src/types/resolver-contracts.ts:129` `static/second-spark/src/bridge/invoke.ts:72` · `M2` `V` | done |
| B/H · P02 ? | R0115 · seedDemo registered, typed and exposed by the bridge | `src/index.ts:194` `src/types/resolver-contracts.ts:135` `static/second-spark/src/bridge/invoke.ts:73` · `M2` `V` | done |
| B/H · P02 ? | R0116 · clearDemo registered, typed and exposed by the bridge | `src/index.ts:195` `src/types/resolver-contracts.ts:125` `static/second-spark/src/bridge/invoke.ts:74` · `M2` `V` | done |
| B/H · P02 ? | R0117 · AppError code | `src/types/errors.ts:1-37` `src/index.ts:26-32` `static/second-spark/src/bridge/invoke.ts:11-45` · `M2` `tests/smoke/resolvers.smoke.test.ts` | done |
| B/H · P02 ? | R0118 · AppError message | `src/types/errors.ts:1-37` `src/index.ts:26-32` `static/second-spark/src/bridge/invoke.ts:11-45` · `M2` `tests/smoke/resolvers.smoke.test.ts` | done |
| B/H · P02 ? | R0119 · Optional fieldErrors | `src/types/errors.ts:1-37` `src/index.ts:26-32` `static/second-spark/src/bridge/invoke.ts:11-45` · `M2` `tests/smoke/resolvers.smoke.test.ts` | done |
| B/H · P02 ? | R0120 · Optional retryAfterSeconds | `src/types/errors.ts:1-37` `src/index.ts:26-32` `static/second-spark/src/bridge/invoke.ts:11-45` · `M2` `tests/smoke/resolvers.smoke.test.ts` | done |
| B/H · P02 ? | R0121 · serializeError returns ok false | `src/types/errors.ts:1-37` `src/index.ts:26-32` `static/second-spark/src/bridge/invoke.ts:11-45` · `M2` `tests/smoke/resolvers.smoke.test.ts` | done |
| B/H · P02 ? | R0122 · Normalize failures at the bridge | `src/types/errors.ts:1-37` `src/index.ts:26-32` `static/second-spark/src/bridge/invoke.ts:11-45` · `M2` `tests/smoke/resolvers.smoke.test.ts` | done |
| B/H · P02 ? | R0123 · Follow-up error and message mapping CONFIRMATION_REQUIRED | `src/types/errors.ts:1-11` `src/resolvers/followup.resolver.ts` `static/second-spark/src/components/ConfirmFollowUp.tsx:10-40` · `M2` `tests/followup.test.ts` | done |
| B/H · P02 ? | R0124 · Follow-up error and message mapping NOT_FOUND | `src/types/errors.ts:1-11` `src/resolvers/followup.resolver.ts` `static/second-spark/src/components/ConfirmFollowUp.tsx:10-40` · `M2` `tests/followup.test.ts` | done |
| B/H · P02 ? | R0125 · Follow-up error and message mapping FORBIDDEN | `src/types/errors.ts:1-11` `src/resolvers/followup.resolver.ts` `static/second-spark/src/components/ConfirmFollowUp.tsx:10-40` · `M2` `tests/followup.test.ts` | done |
| B/H · P02 ? | R0126 · Follow-up error and message mapping EVIDENCE_CHANGED | `src/types/errors.ts:1-11` `src/resolvers/followup.resolver.ts` `static/second-spark/src/components/ConfirmFollowUp.tsx:10-40` · `M2` `tests/followup.test.ts` | done |
| B/H · P02 ? | R0127 · Follow-up error and message mapping IN_PROGRESS | `src/types/errors.ts:1-11` `src/resolvers/followup.resolver.ts` `static/second-spark/src/components/ConfirmFollowUp.tsx:10-40` · `M2` `tests/followup.test.ts` | done |
| B/H · P02 ? | R0128 · Follow-up error and message mapping ISSUE_TYPE_INVALID | `src/types/errors.ts:1-11` `src/resolvers/followup.resolver.ts` `static/second-spark/src/components/ConfirmFollowUp.tsx:10-40` · `M2` `tests/followup.test.ts` | done |
| B/H · P02 ? | R0129 · Follow-up error and message mapping VALIDATION | `src/types/errors.ts:1-11` `src/resolvers/followup.resolver.ts` `static/second-spark/src/components/ConfirmFollowUp.tsx:10-40` · `M2` `tests/followup.test.ts` | done |
| B/H · P02 ? | R0130 · Follow-up error and message mapping RATE_LIMITED | `src/types/errors.ts:1-11` `src/resolvers/followup.resolver.ts` `static/second-spark/src/components/ConfirmFollowUp.tsx:10-40` · `M2` `tests/followup.test.ts` | done |
| B/H · P02 ? | R0131 · Follow-up error and message mapping UNCERTAIN | `src/types/errors.ts:1-11` `src/resolvers/followup.resolver.ts` `static/second-spark/src/components/ConfirmFollowUp.tsx:10-40` · `M2` `tests/followup.test.ts` | done |
| B/H · P02 ? | R0132 · Follow-up error and message mapping UPSTREAM | `src/types/errors.ts:1-11` `src/resolvers/followup.resolver.ts` `static/second-spark/src/components/ConfirmFollowUp.tsx:10-40` · `M2` `tests/followup.test.ts` | done |
| B/H · P02 ? | R0133 · Proposal state draft | `src/types/domain.ts:135-142` `schemas/revival-proposal.schema.json` · `M2` `V` | done |
| B/H · P02 ? | R0134 · Proposal state accepted | `src/types/domain.ts:135-142` `schemas/revival-proposal.schema.json` · `M2` `V` | done |
| B/H · P02 ? | R0135 · Proposal state dismissed | `src/types/domain.ts:135-142` `schemas/revival-proposal.schema.json` · `M2` `V` | done |
| B/H · P02 ? | R0136 · Proposal state creating | `src/types/domain.ts:135-142` `schemas/revival-proposal.schema.json` · `M2` `V` | done |
| B/H · P02 ? | R0137 · Proposal state created | `src/types/domain.ts:135-142` `schemas/revival-proposal.schema.json` · `M2` `V` | done |
| B/H · P02 ? | R0138 · Proposal state creation_uncertain | `src/types/domain.ts:135-142` `schemas/revival-proposal.schema.json` · `M2` `V` | done |
| B/H · P02 ? | R0139 · Demo code FORBIDDEN | `src/types/resolver-contracts.ts:51` `src/integrations/demo-seed.ts` · `M2` `tests/demo-seed.test.ts` | done |
| B/H · P02 ? | R0140 · Demo code VALIDATION | `src/types/resolver-contracts.ts:51` `src/integrations/demo-seed.ts` · `M2` `tests/demo-seed.test.ts` | done |
| B/H · P02 ? | R0141 · Demo code ALREADY_SEEDED | `src/types/resolver-contracts.ts:51` `src/integrations/demo-seed.ts` · `M2` `tests/demo-seed.test.ts` | done |
| B/H · P02 ? | R0142 · Demo code WORKFLOW_UNSUPPORTED | `src/types/resolver-contracts.ts:51` `src/integrations/demo-seed.ts` · `M2` `tests/demo-seed.test.ts` | done |
| B/H · P02 ? | R0143 · Demo code RATE_LIMITED | `src/types/resolver-contracts.ts:51` `src/integrations/demo-seed.ts` · `M2` `tests/demo-seed.test.ts` | done |
| B/H · P02 ? | R0144 · Demo code UPSTREAM | `src/types/resolver-contracts.ts:51` `src/integrations/demo-seed.ts` · `M2` `tests/demo-seed.test.ts` | done |
| B/H · P02 ? | R0145 · No TypeScript any in shared types | `src/types/domain.ts` `src/types/jira.ts` `src/types/confluence.ts` `src/types/resolver-contracts.ts` · `M2` `V` | done |
| B/H · P02 ? | R0146 · Optional unconfirmed Jira wire fields | `src/types/domain.ts` `src/types/jira.ts` `src/types/confluence.ts` `src/types/resolver-contracts.ts` · `M2` `V` | done |
| B/H · P02 ? | R0147 · Optional unconfirmed Confluence fields | `src/types/domain.ts` `src/types/jira.ts` `src/types/confluence.ts` `src/types/resolver-contracts.ts` · `M2` `V` | done |
| B/H · P02 ? | R0148 · ADF nodes | `src/types/domain.ts` `src/types/jira.ts` `src/types/confluence.ts` `src/types/resolver-contracts.ts` · `M2` `V` | done |
| B/H · P02 ? | R0149 · Changelog items with optional author on history | `src/types/domain.ts` `src/types/jira.ts` `src/types/confluence.ts` `src/types/resolver-contracts.ts` · `M2` `V` | done |
| B/H · P02 ? | R0150 · Issue link directions | `src/types/domain.ts` `src/types/jira.ts` `src/types/confluence.ts` `src/types/resolver-contracts.ts` · `M2` `V` | done |
| B/H · P02 ? | R0151 · Transition target statusCategory | `src/types/domain.ts` `src/types/jira.ts` `src/types/confluence.ts` `src/types/resolver-contracts.ts` · `M2` `V` | done |
| B/H · P02 ? | R0152 · createmeta issueTypes and values | `src/types/domain.ts` `src/types/jira.ts` `src/types/confluence.ts` `src/types/resolver-contracts.ts` · `M2` `V` | done |
| B/H · P02 ? | R0153 · Project and component | `src/types/domain.ts` `src/types/jira.ts` `src/types/confluence.ts` `src/types/resolver-contracts.ts` · `M2` `V` | done |
| B/H · P02 ? | R0154 · Link type | `src/types/domain.ts` `src/types/jira.ts` `src/types/confluence.ts` `src/types/resolver-contracts.ts` · `M2` `V` | done |
| B/H · P02 ? | R0155 · Confluence version.createdAt | `src/types/domain.ts` `src/types/jira.ts` `src/types/confluence.ts` `src/types/resolver-contracts.ts` · `M2` `V` | done |
| B/H · P02 ? | R0156 · Confluence _links.next | `src/types/domain.ts` `src/types/jira.ts` `src/types/confluence.ts` `src/types/resolver-contracts.ts` · `M2` `V` | done |
| B/H · P02 ? | R0157 · Shared type IdeaStatus | `src/types/domain.ts:11` · `M2` `V` | done |
| B/H · P02 ? | R0158 · Shared type Provenance | `src/types/domain.ts:12` · `M2` `V` | done |
| B/H · P02 ? | R0159 · Shared type ExtractionMethod | `src/types/domain.ts:13` · `M2` `V` | done |
| B/H · P02 ? | R0160 · Shared type SignalKind | `src/types/domain.ts:14` · `M2` `V` | done |
| B/H · P02 ? | R0161 · Shared type SourceRef | `src/types/domain.ts:20` · `M2` `V` | done |
| B/H · P02 ? | R0162 · Shared type ResolvedBy | `src/types/domain.ts:32` · `M2` `V` | done |
| B/H · P02 ? | R0163 · Shared type Blocker | `src/types/domain.ts:39` · `M2` `V` | done |
| B/H · P02 ? | R0164 · Shared type Idea | `src/types/domain.ts:56` · `M2` `V` | done |
| B/H · P02 ? | R0165 · Shared type Signal | `src/types/domain.ts:90` · `M2` `V` | done |
| B/H · P02 ? | R0166 · Shared type ScoreComponent | `src/types/domain.ts:101` · `M2` `V` | done |
| B/H · P02 ? | R0167 · Shared type SparkScore | `src/types/domain.ts:108` · `M2` `V` | done |
| B/H · P02 ? | R0168 · Shared type Evaluation | `src/types/domain.ts:127` · `M2` `V` | done |
| B/H · P02 ? | R0169 · Shared type ProposalState | `src/types/domain.ts:135` · `M2` `V` | done |
| B/H · P02 ? | R0170 · Shared type RevivalBrief | `src/types/domain.ts:178` · `M2` `V` | done |
| B/H · P02 ? | R0171 · Shared type RevivalProposal | `src/types/domain.ts:143` · `M2` `V` | done |
| B/H · P02 ? | R0172 · Shared type DismissReason | `src/types/domain.ts:169` · `M2` `V` | done |
| B/H · P02 ? | R0173 · Shared type IdeaDecision | `src/types/domain.ts:202` · `M2` `V` | done |
| B/H · P02 ? | R0174 · Shared type Visibility | `src/types/domain.ts:170` · `M2` `V` | done |
| B/H · P02 ? | R0175 · Shared type ProjectSettings | `src/types/domain.ts:219` · `M2` `V` | done |
| B/H · P02 ? | R0176 · Shared type SeedProgress | `src/types/domain.ts:239` · `M2` `V` | done |
| B/H · P02 ? | R0177 · Shared type ChipRef | `src/types/domain.ts:251` · `M2` `V` | done |
| B/H · P02 ? | R0178 · Shared type DiffRow | `src/types/domain.ts:257` · `M2` `V` | done |
| B/H · P02 ? | R0179 · Shared type DiffCard | `src/types/domain.ts:271` · `M2` `V` | done |
| B/H · P02 ? | R0180 · Shared type Freshness | `src/types/domain.ts:278` · `M2` `V` | done |
| B/H · P02 ? | R0181 · Shared type BreakdownRow | `src/types/domain.ts:287` · `M2` `V` | done |
| B/H · P02 ? | R0182 · Shared type ScoreBreakdown | `src/types/domain.ts:294` · `M2` `V` | done |
| B/H · P02 ? | R0183 · Shared type IdeaListItem | `src/types/domain.ts:305` · `M2` `V` | done |
| B/H · P02 ? | R0184 · Shared type RevivalStamp | `src/types/domain.ts:303` · `M2` `V` | done |
| B · P11 ? | R0185 · Exact D.7 settings and seed fields remain provisional | `src/types/domain.ts:173-249` `README.md:76` · `M2` · [G1](gap-prompts.md#g1) | partial |
| H · P02 ? | R0186 · Exact H.2 brief subfields remain provisional | `src/types/domain.ts:173-249` `README.md:76` · `M2` · [G1](gap-prompts.md#g1) | partial |
| H · P02 ? | R0187 · Exact H.3 decision subfields remain provisional | `src/types/domain.ts:173-249` `README.md:76` · `M2` · [G1](gap-prompts.md#g1) | partial |

### Schemas and storage

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| A/B/H · P03/08 ? | R0188 · decision.schema.json · Draft 7 | `schemas/decision.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0189 · decision.schema.json · Closed objects and explicit required lists | `schemas/decision.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0190 · decision.schema.json · String bounds | `schemas/decision.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0191 · decision.schema.json · ISO timestamp pattern | `schemas/decision.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0192 · decision.schema.json · Array caps | `schemas/decision.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0193 · idea.schema.json · Draft 7 | `schemas/idea.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0194 · idea.schema.json · Closed objects and explicit required lists | `schemas/idea.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0195 · idea.schema.json · String bounds | `schemas/idea.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0196 · idea.schema.json · ISO timestamp pattern | `schemas/idea.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0197 · idea.schema.json · Array caps | `schemas/idea.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0198 · revival-proposal.schema.json · Draft 7 | `schemas/revival-proposal.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0199 · revival-proposal.schema.json · Closed objects and explicit required lists | `schemas/revival-proposal.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0200 · revival-proposal.schema.json · String bounds | `schemas/revival-proposal.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0201 · revival-proposal.schema.json · ISO timestamp pattern | `schemas/revival-proposal.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0202 · revival-proposal.schema.json · Array caps | `schemas/revival-proposal.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0203 · storage-envelope.schema.json · Draft 7 | `schemas/storage-envelope.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0204 · storage-envelope.schema.json · Closed objects and explicit required lists | `schemas/storage-envelope.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0205 · storage-envelope.schema.json · String bounds | `schemas/storage-envelope.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0206 · storage-envelope.schema.json · ISO timestamp pattern | `schemas/storage-envelope.schema.json` `src/storage/schemas.ts` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0207 · Idea.schemaVersion required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0208 · Idea.id required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0209 · Idea.jiraKey required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0210 · Idea.projectKey required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0211 · Idea.url required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0212 · Idea.title required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0213 · Idea.problem required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0214 · Idea.proposedSolution required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0215 · Idea.extractionMethod required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0216 · Idea.resolutionName optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0217 · Idea.rejectionNote optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0218 · Idea.tags required (≤100) | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0219 · Idea.components required (≤100) | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0220 · Idea.domain required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0221 · Idea.status required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0222 · Idea.dormancy required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0223 · Idea.ownerAccountId optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0224 · Idea.authorAccountId optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0225 · Idea.shelvedAt optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0226 · Idea.shelvedAtSource required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0227 · Idea.blockers required (≤10) | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0228 · Idea.sourceRefs required (≤100) | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0229 · Idea.evaluation optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0230 · Idea.dismissedAt optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0231 · Idea.demo optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0232 · Idea.createdAt required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0233 · Idea.updatedAt required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0234 · Idea.lastActivityAt required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0235 · SourceRef.product required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0236 · SourceRef.id required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0237 · SourceRef.key optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0238 · SourceRef.title required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0239 · SourceRef.url required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0240 · SourceRef.createdAt optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0241 · SourceRef.updatedAt optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0242 · SourceRef.excerpt optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0243 · Blocker.key required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0244 · Blocker.ref required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0245 · Blocker.discovery required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0246 · Blocker.linkType optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0247 · Blocker.statusName optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0248 · Blocker.statusCategory required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0249 · Blocker.nowState required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0250 · Blocker.resolvedAt optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0251 · Blocker.resolvedBy optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0252 · Blocker.thenState required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0253 · Blocker.thenProvenance required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0254 · Blocker.thenAt optional | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0255 · Blocker.components required (≤100) | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0256 · Blocker.labels required (≤100) | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0257 · ResolvedBy.accountId required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0258 · ResolvedBy.displayName required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0259 · Evaluation.evaluatedAt required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0260 · Evaluation.score required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0261 · Evaluation.signals required (≤20) | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0262 · Evaluation.currentRelated required (≤10) | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0263 · Evaluation.confluence required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0264 · Signal.schemaVersion required = 1 | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0265 · Signal.id required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0266 · Signal.ideaId required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0267 · Signal.kind required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0268 · Signal.sourceRef required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0269 · Signal.observedAt required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0270 · Signal.weight required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0271 · Signal.evidence required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0272 · SparkScore.ideaId required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0273 · SparkScore.value required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0274 · SparkScore.band required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0275 · SparkScore.confidence required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0276 · SparkScore.mode required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0277 · SparkScore.components required (≤5) | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0278 · SparkScore.gates required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0279 · SparkScore.pass required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0280 · SparkScore.formulaVersion required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0281 · SparkScore.generatedAt required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0282 · ScoreComponent.name required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0283 · ScoreComponent.value required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0284 · ScoreComponent.weight required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0285 · ScoreComponent.contribution required | `src/types/domain.ts` `schemas/idea.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0286 · RevivalProposal.schemaVersion required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0287 · RevivalProposal.id required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0288 · RevivalProposal.ideaId required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0289 · RevivalProposal.state required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0290 · RevivalProposal.title required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0291 · RevivalProposal.problemThen required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0292 · RevivalProposal.whyNow required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0293 · RevivalProposal.evidenceNow required (≤20) | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0294 · RevivalProposal.suggestedNextSteps required (≤20) | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0295 · RevivalProposal.score required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0296 · RevivalProposal.evidenceRefs required (≤100) | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0297 · RevivalProposal.brief required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0298 · RevivalProposal.briefHash required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0299 · RevivalProposal.createdJiraIssueKey optional | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0300 · RevivalProposal.createdJiraIssueId optional | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0301 · RevivalProposal.linkStatus optional | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0302 · RevivalProposal.lastError optional | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0303 · RevivalProposal.creatingAt optional | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0304 · RevivalProposal.createdAt required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0305 · RevivalProposal.updatedAt required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0306 · RevivalBrief.schemaVersion required = 1 | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0307 · RevivalBrief.problem required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0308 · RevivalBrief.originalBlockers required (≤10) | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0309 · RevivalBrief.whatChanged required (≤20) | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0310 · RevivalBrief.confluenceContext required (≤5) | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0311 · RevivalBrief.proposedNextStep required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0312 · RevivalBrief.sourceLinks required (≤100) | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0313 · RevivalBrief.notVerified required (≤50) | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0314 · RevivalBrief.scoreLine required | `src/types/domain.ts` `schemas/revival-proposal.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0315 · IdeaDecision.schemaVersion required = 1 | `src/types/domain.ts` `schemas/decision.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0316 · IdeaDecision.ideaId required | `src/types/domain.ts` `schemas/decision.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0317 · IdeaDecision.visibility required | `src/types/domain.ts` `schemas/decision.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0318 · IdeaDecision.reason optional | `src/types/domain.ts` `schemas/decision.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0319 · IdeaDecision.dismissed optional | `src/types/domain.ts` `schemas/decision.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0320 · IdeaDecision.snoozedUntil optional | `src/types/domain.ts` `schemas/decision.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0321 · IdeaDecision.updatedAt required | `src/types/domain.ts` `schemas/decision.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0322 · IdeaDecision.history required (≤20) | `src/types/domain.ts` `schemas/decision.schema.json` · `M3` `V` | done |
| A/B/H · P03/08 ? | R0323 · Source excerpt ≤240 chars | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0324 · Idea ID idea-${jiraIssueId} | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0325 · Signal defined inline in idea schema | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0326 · No standalone signal.schema.json | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0327 · Proposal briefHash eight hex characters | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0328 · Idea schemaVersion 3 on write | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0329 · Proposal schemaVersion 3 on write | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0330 · Idea status dormant | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0331 · Idea status revived | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0332 · Idea status dismissed | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0333 · Idea status archived | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0334 · Provenance observed | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0335 · Provenance reconstructed | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0336 · Provenance inferred | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0337 · Provenance unknown | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0338 · Extraction method section | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0339 · Extraction method heuristic | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0340 · Extraction method summary-only | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0341 · Signal kind blocker_resolved | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0342 · Signal kind related_work_created | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0343 · Signal kind related_page_updated | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0344 · Signal kind related_work_updated | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0345 · Status category new | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0346 · Status category indeterminate | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0347 · Status category done | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0348 · Status category unknown | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0349 · Blocker state resolved | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0350 · Blocker state unresolved | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0351 · Blocker state unknown | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0352 · Discovery issue-link | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0353 · Discovery description-section | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0354 · Dormancy natural | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0355 · Dormancy marked | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0356 · Shelving source changelog | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0357 · Shelving source resolutiondate | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0358 · Shelving source label-changelog | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0359 · Shelving source unknown | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0360 · Link state linked | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0361 · Link state already-linked | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0362 · Link state failed | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0363 · Link state skipped | `src/types/domain.ts` `schemas/idea.schema.json` `schemas/revival-proposal.schema.json` · `M3` `tests/schemas.test.ts` | done |
| A/B/H · P03/08 ? | R0364 · Compile validateIdea | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0365 · Compile validateProposal | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0366 · Compile validateDecision | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0367 · Compile validateEnvelope | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0368 · assertValid reports first Ajv errors as SCHEMA_INVALID | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0369 · Ajv on reads | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0370 · Ajv on writes | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0371 · Envelope carries schemaVersion | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0372 · Envelope carries recordId | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0373 · Envelope carries createdAt | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0374 · Envelope carries updatedAt | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0375 · Envelope carries separately validated payload | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0376 · Measure serialized UTF-8 bytes | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0377 · Records above 240 KiB refused | `src/storage/schemas.ts:14-40` `src/storage/repository.ts:95-124` · `M3` `tests/schemas.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0378 · Strictly below 240 KiB. Exactly 245,760 bytes is accepted and the test expects acceptance | `src/storage/schemas.ts` `src/storage/repository.ts:95-97` · `tests/schemas.test.ts:67-69` `P4` · [G5](gap-prompts.md#g5) | partial |
| A/B/H · P03/08 ? | R0379 · Read v2 ideas | `src/storage/migrations.ts` `src/storage/schemas.ts` `src/storage/repository.ts:182-196` `src/storage/repository.ts:265-282` · `tests/migrations.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0380 · Read v2 proposals | `src/storage/migrations.ts` `src/storage/schemas.ts` `src/storage/repository.ts:182-196` `src/storage/repository.ts:265-282` · `tests/migrations.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0381 · Pure additive migration retains data | `src/storage/migrations.ts` `src/storage/schemas.ts` `src/storage/repository.ts:182-196` `src/storage/repository.ts:265-282` · `tests/migrations.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0382 · Incomplete legacy proposal has needsBriefRebuild marker | `src/storage/migrations.ts` `src/storage/schemas.ts` `src/storage/repository.ts:182-196` `src/storage/repository.ts:265-282` · `tests/migrations.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0383 · Incomplete brief cannot be written as v3 | `src/storage/migrations.ts` `src/storage/schemas.ts` `src/storage/repository.ts:182-196` `src/storage/repository.ts:265-282` · `tests/migrations.test.ts` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0384 · Validate key and ID parts | `src/storage/keys.ts:4-31` `src/storage/repository.ts` · `tests/repository.test.ts` `M2` | done |
| A/B/H · P03/08 ? | R0385 · ss:v1:settings:project:<KEY> | `src/storage/keys.ts:4-31` `src/storage/repository.ts` · `tests/repository.test.ts` `M2` | done |
| A/B/H · P03/08 ? | R0386 · ss:v1:settings:global | `src/storage/keys.ts:4-31` `src/storage/repository.ts` · `tests/repository.test.ts` `M2` | done |
| A/B/H · P03/08 ? | R0387 · ss:v1:scan:last:<KEY> | `src/storage/keys.ts:4-31` `src/storage/repository.ts` · `tests/repository.test.ts` `M2` | done |
| A/B/H · P03/08 ? | R0388 · ss:v1:decision:<ideaId> | `src/storage/keys.ts:4-31` `src/storage/repository.ts` · `tests/repository.test.ts` `M2` | done |
| A/B/H · P03/08 ? | R0389 · ss:v1:seed:<KEY> | `src/storage/keys.ts:4-31` `src/storage/repository.ts` · `tests/repository.test.ts` `M2` | done |
| A/B/H · P03/08 ? | R0390 · Only repository imports @forge/kvs | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0391 · Idea index attributes separate from envelope | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0392 · saveIdea uses OVERRIDE | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0393 · getIdea | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0394 · listIdeasByProject via by-project | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0395 · listIdeasByStatus via by-status | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0396 · appendSnapshot append-only | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0397 · Maximum 50 snapshots per idea | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0398 · latestSnapshot | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0399 · listSnapshots | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0400 · saveProposal | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0401 · getProposal | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0402 · getProposalByIdea | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0403 · Conditional state change setProposalState | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0404 · Corrupt reads include record ID | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0405 · Corrupt listings skip and collect errors | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0406 · lockProposal defaults to label fallback | `src/storage/repository.ts:145-329` · `tests/repository.test.ts` `M3` | done |
| A/B/H · P03/08 ? | R0407 · Project settings get and save | `src/storage/repository.ts:329-416` · `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0408 · Global settings get and save | `src/storage/repository.ts:329-416` · `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0409 · Scan time get and save | `src/storage/repository.ts:329-416` · `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0410 · Independent decision get, save and delete | `src/storage/repository.ts:329-416` · `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0411 · Seed progress get and save | `src/storage/repository.ts:329-416` · `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0412 · Repeated analysis preserves decisions | `src/storage/repository.ts:329-416` · `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0413 · No credential fields or full document fields accepted | `src/storage/repository.ts:329-416` · `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0414 · Activate optional FAIL_IF_EXISTS lock only after live validation. Flag is off and conditional claims plus label search are active | `src/storage/repository.ts` `src/storage/keys.ts:32` `README.md:75` · `tests/repository.test.ts` | out-of-scope |
| A/B/H · P03/08 ? | R0415 · No credential indicators in scanned manifest | `manifest.yml` `static/second-spark/package.json` `src/storage/repository.ts` · `M2` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0416 · No credential indicators in scanned frontend source | `manifest.yml` `static/second-spark/package.json` `src/storage/repository.ts` · `M2` `tests/repository.test.ts` | done |
| A/B/H · P03/08 ? | R0417 · Check credentials throughout Git history. Zero commits and zero tracked files in this checkout | `README.md:80` · `M2` · [G12](gap-prompts.md#g12) | partial |

### D.1 · Extraction

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| A/B · P04 ? | R0418 · Unicode NFKC | `src/engine/normalize.ts` `src/engine/tokenize.ts` · `tests/normalize.test.ts` | done |
| A/B · P04 ? | R0419 · Lowercase | `src/engine/normalize.ts` `src/engine/tokenize.ts` · `tests/normalize.test.ts` | done |
| A/B · P04 ? | R0420 · Strip HTML/XML and storage markup | `src/engine/normalize.ts` `src/engine/tokenize.ts` · `tests/normalize.test.ts` | done |
| A/B · P04 ? | R0421 · Collapse whitespace | `src/engine/normalize.ts` `src/engine/tokenize.ts` · `tests/normalize.test.ts` | done |
| A/B · P04 ? | R0422 · Preserve acronym tokens | `src/engine/normalize.ts` `src/engine/tokenize.ts` · `tests/normalize.test.ts` | done |
| A/B · P04 ? | R0423 · normalizeStorageText retains raw macro text | `src/engine/normalize.ts` `src/engine/tokenize.ts` · `tests/normalize.test.ts` | done |
| A/B · P04 ? | R0424 · Strip punctuation | `src/engine/normalize.ts` `src/engine/tokenize.ts` · `tests/normalize.test.ts` | done |
| A/B · P04 ? | R0425 · Stem trailing s beyond three letters | `src/engine/normalize.ts` `src/engine/tokenize.ts` · `tests/normalize.test.ts` | done |
| A/B · P04 ? | R0426 · Drop stop words | `src/engine/normalize.ts` `src/engine/tokenize.ts` · `tests/normalize.test.ts` | done |
| A/B · P04 ? | R0427 · Adjacent two-word phrases | `src/engine/normalize.ts` `src/engine/tokenize.ts` · `tests/normalize.test.ts` | done |
| A/B · P04 ? | R0428 · dropFrequent uses document frequency strictly above 0.5 | `src/engine/normalize.ts` `src/engine/tokenize.ts` · `tests/normalize.test.ts` | done |
| A/B · P04 ? | R0429 · Null gives no blocks | `src/engine/extract.ts:16-64` `src/engine/extract.config.ts` · `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0430 · Empty gives no blocks | `src/engine/extract.ts:16-64` `src/engine/extract.config.ts` · `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0431 · 20,000 character limit | `src/engine/extract.ts:16-64` `src/engine/extract.config.ts` · `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0432 · Heading block | `src/engine/extract.ts:16-64` `src/engine/extract.config.ts` · `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0433 · Paragraph block | `src/engine/extract.ts:16-64` `src/engine/extract.config.ts` · `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0434 · List item prefix -  | `src/engine/extract.ts:16-64` `src/engine/extract.config.ts` · `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0435 · Mention becomes @text | `src/engine/extract.ts:16-64` `src/engine/extract.config.ts` · `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0436 · Inline card URL | `src/engine/extract.ts:16-64` `src/engine/extract.config.ts` · `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0437 · Hard break newline | `src/engine/extract.ts:16-64` `src/engine/extract.config.ts` · `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0438 · Flatten code blocks | `src/engine/extract.ts:16-64` `src/engine/extract.config.ts` · `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0439 · Flatten tables | `src/engine/extract.ts:16-64` `src/engine/extract.config.ts` · `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0440 · Recurse unknown containers | `src/engine/extract.ts:16-64` `src/engine/extract.config.ts` · `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0441 · Heading delimits section | `src/engine/extract.ts:65-106` `src/engine/extract.config.ts` · `tests/adf.test.ts` `tests/extract.test.ts` `M4` | done |
| A/B · P04 ? | R0442 · Fully bold paragraph up to 40 characters | `src/engine/extract.ts:65-106` `src/engine/extract.config.ts` · `tests/adf.test.ts` `tests/extract.test.ts` `M4` | done |
| A/B · P04 ? | R0443 · Trailing colon up to 40 characters | `src/engine/extract.ts:65-106` `src/engine/extract.config.ts` · `tests/adf.test.ts` `tests/extract.test.ts` `M4` | done |
| A/B · P04 ? | R0444 · Inline ^(label)\s*[:–-]\s+(.+) | `src/engine/extract.ts:65-106` `src/engine/extract.config.ts` · `tests/adf.test.ts` `tests/extract.test.ts` `M4` | done |
| A/B · P04 ? | R0445 · Case-insensitive labels | `src/engine/extract.ts:65-106` `src/engine/extract.config.ts` · `tests/adf.test.ts` `tests/extract.test.ts` `M4` | done |
| A/B · P04 ? | R0446 · Unknown heading ends body | `src/engine/extract.ts:65-106` `src/engine/extract.config.ts` · `tests/adf.test.ts` `tests/extract.test.ts` `M4` | done |
| A/B · P04 ? | R0447 · Newline-joined trimmed bodies | `src/engine/extract.ts:65-106` `src/engine/extract.config.ts` · `tests/adf.test.ts` `tests/extract.test.ts` `M4` | done |
| A/B · P04 ? | R0448 · 1,000 character body limit | `src/engine/extract.ts:65-106` `src/engine/extract.config.ts` · `tests/adf.test.ts` `tests/extract.test.ts` `M4` | done |
| A/B · P04 ? | R0449 · Prefer sentence end . ! ? | `src/engine/extract.ts:65-106` `src/engine/extract.config.ts` · `tests/adf.test.ts` `tests/extract.test.ts` `M4` | done |
| A/B · P04 ? | R0450 · Hard cut with ellipsis | `src/engine/extract.ts:65-106` `src/engine/extract.config.ts` · `tests/adf.test.ts` `tests/extract.test.ts` `M4` | done |
| A/B · P04 ? | R0451 · problem label “problem” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0452 · problem label “problem statement” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0453 · problem label “background” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0454 · problem label “context” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0455 · problem label “pain point” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0456 · problem label “why” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0457 · solution label “proposed solution” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0458 · solution label “proposal” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0459 · solution label “solution” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0460 · solution label “idea” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0461 · solution label “approach” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0462 · blockers label “blocked by” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0463 · blockers label “blockers” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0464 · blockers label “dependencies” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0465 · blockers label “depends on” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0466 · blockers label “prerequisites” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0467 · rejection label “why shelved” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0468 · rejection label “reason shelved” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0469 · rejection label “rejection reason” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0470 · rejection label “decision” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0471 · rejection label “outcome” | `src/engine/extract.config.ts` `src/engine/extract.ts:65-105` · `M4` `tests/extract.test.ts` | done |
| A/B · P04 ? | R0472 · section requires both named sections | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0473 · heuristic uses first paragraph when problem absent | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0474 · Solution fallback second paragraph then summary | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0475 · summary-only has empty proposed solution | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0476 · Summary title ≤200 | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0477 · Sorted lowercase tags | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0478 · Strip second-spark-* | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0479 · Lowercase components | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0480 · Domain first component or lowercase project key | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0481 · Assignee owner | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0482 · Creator author | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0483 · Resolution name | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0484 · Rejection note | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0485 · second-spark-dormant marks dormancy | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0486 · second-spark-demo sets demo | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0487 · second-spark-rejected survives as suppression flag | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0488 · Inward /blocked by/i links | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0489 · Blockers section uses \b[A-Z][A-Z0-9_]{1,9}-\d+\b | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0490 · Links win duplicates | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0491 · Own key excluded | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0492 · Cap ten distinct blockers | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0493 · Return dropped count | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0494 · No objectives, capabilities or effort extraction | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |
| A/B · P04 ? | R0495 · No Confluence blocker discovery | `src/engine/extract.ts:109-198` · `tests/extract.test.ts` `tests/adf.test.ts` `M4` | done |

### C.2 · Provenance

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| B/H · P05 ? | R0496 · Latest non-null resolution change first | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0497 · resolutiondate next | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0498 · Latest dormant-label addition third | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0499 · Unknown shelf otherwise | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0500 · Done uses resolutiondate | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0501 · Done without resolutiondate uses latest status change | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0502 · Undated Done without observation has unknown past | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0503 · Observed open snapshot wins | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0504 · Later resolution reconstructs open | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0505 · Earlier or equal resolution reconstructs resolved | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0506 · Open without dates inferred | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0507 · Unreadable 403 or 404 current state unknown | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0508 · Done now resolved | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0509 · New now unresolved | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0510 · Indeterminate now unresolved | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0511 · Snapshot when missing | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0512 · Snapshot on changed category | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0513 · No repeat for identical inputs | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0514 · Unreadable changelog flags historyReadable false | `src/engine/then-now.ts:6-93` `src/engine/blockers.ts:17-66` · `tests/then-now.test.ts` | done |
| B/H · P05 ? | R0515 · Attribute resolvedBy only to the supplied status-to-Done author. A status item without a destination is accepted | `src/engine/blockers.ts:17-33` · `P5` `tests/then-now.test.ts` · [G2](gap-prompts.md#g2) | partial |
| B/H · P05 ? | R0516 · Exclude unknown current state from B denominator after an open snapshot | `src/engine/then-now.ts:95-114` `src/engine/spark-score.ts:20-25` `src/engine/spark-score.ts:51-86` `src/engine/diff.ts:7-21` `src/engine/explanations.ts:9-12` · `P1` `tests/then-now.test.ts` · [G2](gap-prompts.md#g2) | partial |
| B/H · P05 ? | R0517 · Diff countsTowardScore excludes unavailable current status | `src/engine/then-now.ts:95-114` `src/engine/spark-score.ts:20-25` `src/engine/spark-score.ts:51-86` `src/engine/diff.ts:7-21` `src/engine/explanations.ts:9-12` · `P1` `tests/then-now.test.ts` · [G2](gap-prompts.md#g2) | partial |
| B/H · P05 ? | R0518 · Blocker summary counts only eligible blockers when a previously observed record becomes unreadable | `src/engine/then-now.ts:95-114` `src/engine/spark-score.ts:20-25` `src/engine/spark-score.ts:51-86` `src/engine/diff.ts:7-21` `src/engine/explanations.ts:9-12` · `P1` `tests/then-now.test.ts` · [G2](gap-prompts.md#g2) | partial |
| B/H · P05 ? | R0519 · G1 cannot rely on the only currently unreadable blocker | `src/engine/then-now.ts:95-114` `src/engine/spark-score.ts:20-25` `src/engine/spark-score.ts:51-86` `src/engine/diff.ts:7-21` `src/engine/explanations.ts:9-12` · `P1` `tests/then-now.test.ts` · [G2](gap-prompts.md#g2) | partial |
| B/H · P05 ? | R0520 · Unreadable history always prevents G2. Analysis enforces this but pure helpers with a fallback date do not | `src/engine/spark-score.ts:71-86` `src/engine/then-now.ts:112` `src/resolvers/analysis.resolver.ts:110-114` · `P2` `tests/analysis.test.ts` `tests/then-now.test.ts` · [G2](gap-prompts.md#g2) | partial |

### Candidates and signals

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| B · P05 ? | R0521 · At least two distinct informative terms | `src/engine/candidates.ts:7-82` `src/resolvers/analysis.resolver.ts:79-95` · `tests/candidates.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0522 · One shared bigram qualifies | `src/engine/candidates.ts:7-82` `src/resolvers/analysis.resolver.ts:79-95` · `tests/candidates.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0523 · Exclude idea | `src/engine/candidates.ts:7-82` `src/resolvers/analysis.resolver.ts:79-95` · `tests/candidates.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0524 · Exclude blockers | `src/engine/candidates.ts:7-82` `src/resolvers/analysis.resolver.ts:79-95` · `tests/candidates.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0525 · Exclude dormant work | `src/engine/candidates.ts:7-82` `src/resolvers/analysis.resolver.ts:79-95` · `tests/candidates.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0526 · Rank by overlap count | `src/engine/candidates.ts:7-82` `src/resolvers/analysis.resolver.ts:79-95` · `tests/candidates.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0527 · Break ties by key | `src/engine/candidates.ts:7-82` `src/resolvers/analysis.resolver.ts:79-95` · `tests/candidates.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0528 · Maximum ten per idea | `src/engine/candidates.ts:7-82` `src/resolvers/analysis.resolver.ts:79-95` · `tests/candidates.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0529 · 400 eligible pairs across a run | `src/engine/candidates.ts:7-82` `src/resolvers/analysis.resolver.ts:79-95` · `tests/candidates.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0530 · Related by shared terms (not proof) | `src/engine/candidates.ts:7-82` `src/resolvers/analysis.resolver.ts:79-95` · `tests/candidates.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0531 · No lexical points in score | `src/engine/candidates.ts:7-82` `src/resolvers/analysis.resolver.ts:79-95` · `tests/candidates.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0532 · blocker_resolved weight .85 | `src/engine/signals.ts:4-63` `src/resolvers/analysis.steps.ts:193-202` · `tests/signals.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0533 · related_work_created weight .80 | `src/engine/signals.ts:4-63` `src/resolvers/analysis.steps.ts:193-202` · `tests/signals.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0534 · related_work_updated weight .55 | `src/engine/signals.ts:4-63` `src/resolvers/analysis.steps.ts:193-202` · `tests/signals.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0535 · related_page_updated weight .70 | `src/engine/signals.ts:4-63` `src/resolvers/analysis.steps.ts:193-202` · `tests/signals.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0536 · Blocker signal dated at resolution | `src/engine/signals.ts:4-63` `src/resolvers/analysis.steps.ts:193-202` · `tests/signals.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0537 · Current work strictly after parking | `src/engine/signals.ts:4-63` `src/resolvers/analysis.steps.ts:193-202` · `tests/signals.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0538 · Unknown parking uses 30 days for current work | `src/engine/signals.ts:4-63` `src/resolvers/analysis.steps.ts:193-202` · `tests/signals.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0539 · Dated page must match exact idea or resolved key in analysis | `src/engine/signals.ts:4-63` `src/resolvers/analysis.steps.ts:193-202` · `tests/signals.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0540 · Every signal carries a URL | `src/engine/signals.ts:4-63` `src/resolvers/analysis.steps.ts:193-202` · `tests/signals.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0541 · Factual evidence string | `src/engine/signals.ts:4-63` `src/resolvers/analysis.steps.ts:193-202` · `tests/signals.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0542 · Deduplicate events | `src/engine/signals.ts:4-63` `src/resolvers/analysis.steps.ts:193-202` · `tests/signals.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0543 · At most twenty signals | `src/engine/signals.ts:4-63` `src/resolvers/analysis.steps.ts:193-202` · `tests/signals.test.ts` `tests/analysis.test.ts` | done |
| B · P05 ? | R0544 · Age in days | `src/engine/momentum.ts:6-16` · `tests/momentum.test.ts` `tests/spark-score.fixture.test.ts` | done |
| B · P05 ? | R0545 · Exponential half-life 45 days | `src/engine/momentum.ts:6-16` · `tests/momentum.test.ts` `tests/spark-score.fixture.test.ts` | done |
| B · P05 ? | R0546 · Top five after decay | `src/engine/momentum.ts:6-16` · `tests/momentum.test.ts` `tests/spark-score.fixture.test.ts` | done |
| B · P05 ? | R0547 · One minus product of complements | `src/engine/momentum.ts:6-16` · `tests/momentum.test.ts` `tests/spark-score.fixture.test.ts` | done |
| B · P05 ? | R0548 · Cap momentum at .95 | `src/engine/momentum.ts:6-16` · `tests/momentum.test.ts` `tests/spark-score.fixture.test.ts` | done |

### Scoring and fixtures

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| B · P06/07 ? | R0549 · Engine has no ambient clock reads | `src/engine/spark-score.ts:16-88` `src/engine/momentum.ts` `src/engine/proposal-builder.ts` · `M2` `tests/spark-score.fixture.test.ts` | done |
| B · P06/07 ? | R0550 · No randomness | `src/engine/spark-score.ts:16-88` `src/engine/momentum.ts` `src/engine/proposal-builder.ts` · `M2` `tests/spark-score.fixture.test.ts` | done |
| B · P06/07 ? | R0551 · No network or filesystem calls | `src/engine/spark-score.ts:16-88` `src/engine/momentum.ts` `src/engine/proposal-builder.ts` · `M2` `tests/spark-score.fixture.test.ts` | done |
| B · P06/07 ? | R0552 · Same input yields byte-identical score | `src/engine/spark-score.ts:16-88` `src/engine/momentum.ts` `src/engine/proposal-builder.ts` · `M2` `tests/spark-score.fixture.test.ts` | done |
| B · P06/07 ? | R0553 · generatedAt from explicit nowMs | `src/engine/spark-score.ts:16-88` `src/engine/momentum.ts` `src/engine/proposal-builder.ts` · `M2` `tests/spark-score.fixture.test.ts` | done |
| B · P06/07 ? | R0554 · B weight .40 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0555 · O weight .15 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0556 · M weight .15 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0557 · X weight .15 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0558 · R weight .15 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0559 · Clamp components to [0,1] | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0560 · B resolved fraction for known, provable blockers | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0561 · B zero without provable blockers | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0562 · Observed, reconstructed and inferred open provenance accepted | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0563 · Resolved before parking excluded | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0564 · O component Jaccard .6 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0565 · O tag Jaccard .4 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0566 · Exact lowercase sets | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0567 · Empty unions score zero | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0568 · Enablers include resolved provable blockers and structured current work | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0569 · No reserved labels in overlap | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0570 · Momentum feeds M | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0571 · X distinct pages after parking | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0572 · X k=0 yields 0 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0573 · X k=1 yields .5 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0574 · X k≥2 capped at 1 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0575 · No Confluence X=0 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0576 · Jira-only ceiling 85 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0577 · Readiness .5 for nonempty all Done | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0578 · Readiness .25 for assignee | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0579 · Extraction .25 times 1, .5 or 0 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0580 · Round summed points | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0581 · quiet below 60 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0582 · promising 60–74 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0583 · strong from 75 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0584 · G1 requires provable open-at-parking blocker for known states | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0585 · G2 requires resolved provable blocker for readable history | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0586 · G3 requires at least one signal | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0587 · G3 requires URLs on all signals | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0588 · G4 requires unsuppressed | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0589 · G5 requires 60+ | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0590 · Pass requires all five | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0591 · Confidence coverage .5 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0592 · Mean provenance quality .3 with 1/.8/.6 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0593 · Breadth .2 with full 1 or Jira-only .5 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0594 · Round confidence to two decimal places | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0595 · Formula version 2.0 | `src/engine/spark-score.ts:16-88` · `tests/spark-score.fixture.test.ts` `tests/score-views.test.ts` `M4` | done |
| B · P06/07 ? | R0596 · NOW 2026-12-20T12:00:00Z | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0597 · DEMO-1 marked and assigned with section extraction | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0598 · Parking 2026-12-15 09:00Z | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0599 · DEMO-2 resolved Dec 18 10:00Z | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0600 · DEMO-3 resolved Dec 19 09:00Z | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0601 · DEMO-4 created Dec 17 15:00Z | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0602 · One Dec 19 14:00Z page | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0603 · Four URL-bearing signals | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0604 · A 1/.867/.95/.5/1 → 90 strong .94 pass | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0605 · A raw momentum .998 rounded to three decimals | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0606 · B Jira-only 82 strong .84 pass | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0607 · C open DEMO-3 .5/.867/.95/.5/.5 → 62 promising .94 pass | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0608 · D control 0/.133/.765/0/.5 → 21 quiet .88 G2 and G5 false | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0609 · E supplied signals 0/.867/.95/.5/1 → 50 quiet .20 G1 G2 G5 false | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0610 · F deterministic JSON | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0611 · Misleading tags cannot pass | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0612 · No signals cannot pass | `tests/fixtures/demo-field-diagnostics.ts` `src/engine/spark-score.ts` · `tests/spark-score.fixture.test.ts` `P3` | done |
| B · P06/07 ? | R0613 · Case E input reconciliation. Supplied signals yield 50, regenerated signals yield 49. Confirm fixture versus pipeline scope without tuning | `tests/fixtures/demo-field-diagnostics.ts:89-110` `src/engine/signals.ts:29-46` · `P3` `tests/spark-score.fixture.test.ts` · [G3](gap-prompts.md#g3) | partial |

### Atlassian clients

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| A/B · P09 ? | R0614 · api.asUser for Jira | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0615 · api.asUser for Confluence | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0616 · Forge route tags | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0617 · Validate project before JQL with ^[A-Z][A-Z0-9_]{1,9}$ | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0618 · Issue keys ^[A-Z][A-Z0-9_]{1,9}-\d+$ | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0619 · Reject DEMO-1" OR 1=1 | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0620 · Proposal label identifier ^[a-z0-9-]+$ | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0621 · Space ID ^\d{1,20}$ | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0622 · Page size 50 | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0623 · Jira nextPageToken | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0624 · Jira three-page cap | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0625 · Confluence _links.next cursor | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0626 · Confluence three-page cap | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0627 · At most three concurrent requests across products per run | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0628 · Per-run summary cache | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0629 · GET retries ≤2 | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0630 · Safe search retries ≤2 when enabled | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0631 · Honor Retry-After | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0632 · Bounded exponential backoff | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0633 · No automatic create retry | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0634 · No automatic link POST retry at transport | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0635 · No transition retry | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0636 · No DELETE retry | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0637 · 400 validation without retry | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0638 · 401 INSTALL_REQUIRED | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0639 · 403 FORBIDDEN without throw | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0640 · 404 UNAVAILABLE without throw | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0641 · 429 RATE_LIMITED | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0642 · 5xx safe reads only | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0643 · Network retries bounded | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0644 · Preserve failure versus empty results | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0645 · GUARD_FAILED on mismatch | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0646 · Redacted shape logging | `src/integrations/jira.client.ts:18-101` `src/integrations/confluence.client.ts:13-92` `src/integrations/response-guards.ts:149-264` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0647 · POST /rest/api/3/search/jql JSON | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0648 · Dormant project filter with marked OR Done older than configured N days | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0649 · Omit label branch when marked disabled | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0650 · Current updated >= -30d | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0651 · Descending updated sort | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0652 · Key-in batch filter | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0653 · Duplicate label filter scoped to project | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0654 · Separate demo searches restrict roles | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0655 · Search field summary | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0656 · Search field description | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0657 · Search field labels | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0658 · Search field project | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0659 · Search field status | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0660 · Search field created | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0661 · Search field updated | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0662 · Search field resolutiondate | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0663 · Search field assignee | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0664 · Search field creator | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0665 · Search field issuetype | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0666 · Search field components | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0667 · Search field issuelinks | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0668 · Search field resolution | `src/integrations/jira.client.ts:18-51` `src/integrations/jira.client.ts:96-104` · `tests/clients.test.ts` `M5` | done |
| A/B · P09 ? | R0669 · getIssue | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0670 · getChangelog with author | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0671 · getMyPermissions | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0672 · listProjects action=create | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0673 · listIssueTypes via createmeta | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0674 · Accept issueTypes | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0675 · Accept values | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0676 · listLinkTypes inward equals outward | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0677 · listComponents | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0678 · createIssue | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0679 · createLink | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0680 · getIssueLinks fields=issuelinks | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0681 · getTransitions expand=transitions.fields | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0682 · transitionIssue | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0683 · deleteIssue | `src/integrations/jira.client.ts:107-207` `src/integrations/response-guards.ts:42-148` · `tests/clients.test.ts` `tests/guards.test.ts` `M5` | done |
| A/B · P09 ? | R0684 · listSpaces /wiki/api/v2/spaces | `src/integrations/confluence.client.ts:13-92` `src/resolvers/analysis.steps.ts:167-203` · `tests/clients.test.ts` `tests/analysis.test.ts` `M5` | done |
| A/B · P09 ? | R0685 · listSpacePages /wiki/api/v2/spaces/{id}/pages | `src/integrations/confluence.client.ts:13-92` `src/resolvers/analysis.steps.ts:167-203` · `tests/clients.test.ts` `tests/analysis.test.ts` `M5` | done |
| A/B · P09 ? | R0686 · body-format=storage | `src/integrations/confluence.client.ts:13-92` `src/resolvers/analysis.steps.ts:167-203` · `tests/clients.test.ts` `tests/analysis.test.ts` `M5` | done |
| A/B · P09 ? | R0687 · Version date from version.createdAt | `src/integrations/confluence.client.ts:13-92` `src/resolvers/analysis.steps.ts:167-203` · `tests/clients.test.ts` `tests/analysis.test.ts` `M5` | done |
| A/B · P09 ? | R0688 · Only transient raw body | `src/integrations/confluence.client.ts:13-92` `src/resolvers/analysis.steps.ts:167-203` · `tests/clients.test.ts` `tests/analysis.test.ts` `M5` | done |
| A/B · P09 ? | R0689 · Persist summary title, URL, date and matched keys | `src/integrations/confluence.client.ts:13-92` `src/resolvers/analysis.steps.ts:167-203` · `tests/clients.test.ts` `tests/analysis.test.ts` `M5` | done |
| A/B · P09 ? | R0690 · 404 page read is unavailable | `src/integrations/confluence.client.ts:13-92` `src/resolvers/analysis.steps.ts:167-203` · `tests/clients.test.ts` `tests/analysis.test.ts` `M5` | done |

### D.3 · Analysis

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| B · P12 ? | R0691 · runAnalysisCore accepts explicit nowMs | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0692 · Single top-level clock read | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0693 · Validate project key | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0694 · Project settings then defaults | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0695 · 60-second per-project limit | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0696 · RATE_LIMITED includes retryAfterSeconds | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0697 · Required Jira unavailable gives errors and no score | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0698 · Confluence ok | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0699 · Confluence not_configured | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0700 · Confluence unavailable | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0701 · Natural dormant needs 90 days minimum | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0702 · Cap 25 ideas | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0703 · Score only with at least one blocker | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0704 · Current work all statuses in 30 days | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0705 · Read idea changelog | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0706 · Batch unique blocker keys | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0707 · Up to 20 blocker histories per run | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0708 · Highest-promise ideas first | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0709 · Reuse cached author for unchanged resolution | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0710 · Skip unconfigured page scan | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0711 · Skip pages through earliest parking | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0712 · Exact idea or resolved blocker keys | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0713 · Keep lexical suggestions distinct | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0714 · Generate signals before snapshot | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0715 · Snapshot before scoring | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0716 · Use decision for suppression | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0717 · Persist evaluation on Idea | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0718 · No decision writes | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0719 · Failed sources create error rows | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0720 · Unreadable history banner | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0721 · Force G2 false in analysis | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0722 · No automatic search POST retry in analysis | `src/resolvers/analysis.resolver.ts:31-169` `src/resolvers/analysis.steps.ts:28-221` · `tests/analysis.test.ts` `M5` | done |
| B · P12 ? | R0723 · Configured but unavailable Confluence must stay distinct from an unconfigured space in X text. Both currently say no space configured | `src/resolvers/analysis.resolver.ts:115-119` `src/engine/explanations.ts:37-43` · `P6` `tests/analysis.test.ts` · [G6](gap-prompts.md#g6) | partial |

### D.5 · Proposals and follow-up

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| B/H · P13 ? | R0724 · Dedupe key includes idea ID, blocker key and resolvedAt | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0725 · Only resolved provable blocker events in proposal ID | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0726 · Sort blockerKey@resolvedAt | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0727 · node:crypto SHA-256 first eight hex | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0728 · p-${ideaId}-${suffix} label-safe | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0729 · New resolution changes ID | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0730 · Canonical ordered keys for briefHash | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0731 · Draft requires passing evaluation | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0732 · NOT_FOUND missing idea | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0733 · NOT_ELIGIBLE failing gates | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0734 · SUPPRESSED hidden or rejected idea | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0735 · Same evidence returns same draft | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0736 · Brief retained with edits | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0737 · Edited text 1–500 characters | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0738 · No control characters | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0739 · Edit only current draft or STATE | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0740 · Rebuild incomplete v2 brief | `src/engine/proposal-builder.ts:13-50` `src/resolvers/proposals.resolver.ts:9-68` · `tests/proposal-builder.test.ts` `tests/proposals.test.ts` `tests/score-views.test.ts` | done |
| B/H · P13 ? | R0741 · Literal confirm true before load | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0742 · Load proposal and idea | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0743 · Created state reuses issue | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0744 · Creating younger than 60 s returns IN_PROGRESS | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0745 · Target CREATE_ISSUES | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0746 · Target LINK_ISSUES | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0747 · Source LINK_ISSUES | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0748 · Permission failure writes nothing | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0749 · Re-read stored gates and suppression | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0750 · Re-fetch original and stored blockers | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0751 · Changed category blocks creation | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0752 · EVIDENCE_CHANGED marks stale | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0753 · Search spark-proposal-<id> in target before POST | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0754 · Adopt single matching issue | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0755 · Failed duplicate search prevents create | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0756 · Conditional creating claim | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0757 · Persist creatingAt | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0758 · Best effort lock only behind flag | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0759 · Concurrent confirmation produces one create in mocks | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0760 · Set target project | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0761 · Configured issue type | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0762 · Revisit: title truncated to 240 | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0763 · ADF from stored brief | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0764 · second-spark-followup label | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0765 · spark-proposal-<id> label | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0766 · Assignee only on request | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0767 · 201 saves created key | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0768 · 400 returns fieldErrors | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0769 · Issue type error ISSUE_TYPE_INVALID | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0770 · Rejected create returns accepted | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0771 · 401 and 403 map to FORBIDDEN | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0772 · 404 NOT_FOUND | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0773 · 429 RATE_LIMITED with retry timing | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0774 · 5xx creation_uncertain | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0775 · Timeout UNCERTAIN | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0776 · Recovery starts with label lookup | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0777 · No blind repost during indexing lag | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0778 · No edit or comment on original in follow-up | `src/resolvers/followup.resolver.ts:37-78` `src/resolvers/followup.resolver.ts:126-242` · `tests/followup.test.ts` `tests/smoke/flow.smoke.test.ts` `M5` | done |
| B/H · P13 ? | R0779 · Reverify current blocker membership and passing gates before create. The original is fetched but only stored blocker keys are checked and prior signal, work and page inputs are reused | `src/resolvers/followup.resolver.ts:45-77` `src/engine/extract.ts:120-155` · `tests/followup.test.ts` `M5` · [G7](gap-prompts.md#g7) | partial |
| B/H · P13 ? | R0780 · GET links before writing | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0781 · Match type and either direction | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0782 · already-linked skips POST | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0783 · Symmetric names only | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0784 · Relates default | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0785 · No symmetric type skips with warning | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0786 · New issue inward | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0787 · Idea outward | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0788 · Link failure keeps issue success | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0789 · 403 Missing Link Issues permission | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0790 · 404 Link type not found or issue linking is disabled | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0791 · 400 Jira error text | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0792 · 429 wait then retry once | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0793 · Retry link only for created proposals | `src/resolvers/followup.resolver.ts:80-125` `src/resolvers/followup.resolver.ts:240-245` `src/engine/settings.ts` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0794 · Plain text ADF | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0795 · Link marks only | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0796 · No mention nodes | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0797 · No rendered HTML | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0798 · No full source bodies | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0799 · Serialized document under 8,000 characters | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0800 · At most ten per list | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0801 · +N more suffix | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0802 · Heading Problem | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0803 · Heading Original blocker | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0804 · Heading What changed | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0805 · Heading Proposed next step | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0806 · Heading Source links | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0807 · Evidence score with five contributions, score, band and formula | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |
| B/H · P13 ? | R0808 · Not verified appendix | `src/engine/adf.ts:7-45` · `tests/followup.test.ts` `M5` | done |

### H.3 · Decisions

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| H · P13 ? | R0809 · Any authorized page reader may act | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0810 · Snooze exactly 30 days | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0811 · Other durations rejected | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0812 · Strict future snoozedUntil | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0813 · Dismiss outdated | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0814 · Dismiss duplicate | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0815 · Dismiss not_priority | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0816 · Note ≤200 characters | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0817 · dismissProposal alias defaults to not_priority | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0818 · Restore removes suppression | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0819 · NOTHING_TO_RESTORE | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0820 · Newest 20 history events | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0821 · History byAccountId | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0822 · History scoreAtTime | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0823 · Outdated stays dismissed | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0824 · Duplicate stays dismissed | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0825 · Only strictly later resolution revives not_priority | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0826 · REVIVE_ON_NEW_EVIDENCE flags | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0827 · Non-visible suppresses score | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |
| H · P13 ? | R0828 · second-spark-rejected suppresses score | `src/resolvers/decision.resolver.ts` `src/engine/visibility.ts` · `tests/decision.test.ts` `tests/visibility.test.ts` `tests/analysis.test.ts` | done |

### E.2 · Demo

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| B/H · P10 ? | R0829 · Administrator canEdit only | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0830 · Typed project confirmation | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0831 · CREATE_ISSUES before seeding | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0832 · TRANSITION_ISSUES before seeding | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0833 · LINK_ISSUES before seeding | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0834 · Denied seed writes nothing | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0835 · Real Jira issues only | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0836 · Persist progress per project | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0837 · Search role before create | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0838 · Use settings.followUp.issueTypeId | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0839 · second-spark-demo on all | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0840 · Role label second-spark-demo-<role> | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0841 · Stage create | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0842 · Stage park | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0843 · Stage unblock | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0844 · Stage current | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0845 · Next analyze | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0846 · Main idea assigned to actor | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0847 · First available component on main idea, main blockers and related only | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0848 · No component fallback | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0849 · Idea Problem heading | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0850 · Idea Proposed solution heading | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0851 · Idea Blocked by heading | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0852 · Idea dormant, offline and diagnostics | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0853 · Blocker A offline | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0854 · Blocker B diagnostics | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0855 · Control dormant and offline | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0856 · Control blocker left open | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0857 · Blocks idea inward twice | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0858 · Control linked to control blocker | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0859 · First Done-category transition | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0860 · No transition WORKFLOW_UNSUPPORTED | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0861 · Won't Do only if offered | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0862 · Wait 1,500 ms before unblocking | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0863 · Done resolution only if offered | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0864 · Related offline, diagnostics and mobile | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0865 · Specified offline packet description | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0866 · Optional In Progress | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0867 · Unrelated dashboard performance | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0868 · Snippet with both blockers and related key | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0869 · Repeated steps do not create duplicates | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0870 · Mock scores 82/90 with component | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0871 · Mock scores 73/81 without component | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0872 · Control absent from Worth reopening | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0873 · Cleanup requires delete permission | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0874 · Cleanup needs typed confirmation | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0875 · Only matching demo issues in project | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0876 · Refuse more than 20 | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0877 · Return deleted count | `src/integrations/demo-seed.ts` `src/resolvers/demo.resolver.ts` · `tests/demo-seed.test.ts` `tests/smoke/flow.smoke.test.ts` `docs/runbook.md:54-86` | done |
| B/H · P10 ? | R0878 · Role idea · Offline diagnostics for field technicians | `src/integrations/demo-seed.ts:23-40` · `tests/demo-seed.test.ts` `docs/runbook.md:69-86` | done |
| B/H · P10 ? | R0879 · Role blocker-a · Local data store for mobile app | `src/integrations/demo-seed.ts:23-40` · `tests/demo-seed.test.ts` `docs/runbook.md:69-86` | done |
| B/H · P10 ? | R0880 · Role blocker-b · Diagnostic content export format | `src/integrations/demo-seed.ts:23-40` · `tests/demo-seed.test.ts` `docs/runbook.md:69-86` | done |
| B/H · P10 ? | R0881 · Role control · Offline mode for admin dashboard | `src/integrations/demo-seed.ts:23-40` · `tests/demo-seed.test.ts` `docs/runbook.md:69-86` | done |
| B/H · P10 ? | R0882 · Role control-blocker · open blocker | `src/integrations/demo-seed.ts:23-40` · `tests/demo-seed.test.ts` `docs/runbook.md:69-86` | done |
| B/H · P10 ? | R0883 · Role related · Offline diagnostic packet for mobile field teams | `src/integrations/demo-seed.ts:23-40` · `tests/demo-seed.test.ts` `docs/runbook.md:69-86` | done |
| B/H · P10 ? | R0884 · Role unrelated · Dashboard filter performance | `src/integrations/demo-seed.ts:23-40` · `tests/demo-seed.test.ts` `docs/runbook.md:69-86` | done |

### D.4 and D.7 · Prompt 11

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| B · P11 ? | R0885 · Administer project or Jira admin may edit | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts` · `tests/settings.test.ts` `M5` | done |
| B · P11 ? | R0886 · Any reader may check health | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts` · `tests/settings.test.ts` `M5` | done |
| B · P11 ? | R0887 · Server-side canEdit required for writes | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts` · `tests/settings.test.ts` `M5` | done |
| B · P11 ? | R0888 · Default follow-up project is source | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts` · `tests/settings.test.ts` `M5` | done |
| B · P11 ? | R0889 · Default link Relates | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts` · `tests/settings.test.ts` `M5` | done |
| B · P11 ? | R0890 · Default Jira-only | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts` · `tests/settings.test.ts` `M5` | done |
| B · P11 ? | R0891 · Include marked by default | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts` · `tests/settings.test.ts` `M5` | done |
| B · P11 ? | R0892 · Issue type membership enforced | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts` · `tests/settings.test.ts` `M5` | done |
| B · P11 ? | R0893 · Symmetric link validation | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts` · `tests/settings.test.ts` `M5` | done |
| B · P11 ? | R0894 · Space ID format validated | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts` · `tests/settings.test.ts` `M5` | done |
| B · P11 ? | R0895 · Integer dormancy 30–720 | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts` · `tests/settings.test.ts` `M5` | done |
| B · P11 ? | R0896 · healthCheck omits projectKey | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts:6-30` `src/resolvers/analysis.resolver.ts:50-52` · `M5` `tests/settings.test.ts` · [G13](gap-prompts.md#g13) | partial |
| B · P11 ? | R0897 · Health lacks not_configured state | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts:6-30` `src/resolvers/analysis.resolver.ts:50-52` · `M5` `tests/settings.test.ts` · [G13](gap-prompts.md#g13) | partial |
| B · P11 ? | R0898 · getSettings requires a payload projectKey instead of accepting context alone | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts:6-30` `src/resolvers/analysis.resolver.ts:50-52` · `M5` `tests/settings.test.ts` · [G13](gap-prompts.md#g13) | partial |
| B · P11 ? | R0899 · getSettings lacks separate defaults and top-level projectKey | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts:6-30` `src/resolvers/analysis.resolver.ts:50-52` · `M5` `tests/settings.test.ts` · [G13](gap-prompts.md#g13) | partial |
| B · P11 ? | R0900 · Default issue type named Task is not resolved | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts:6-30` `src/resolvers/analysis.resolver.ts:50-52` · `M5` `tests/settings.test.ts` · [G13](gap-prompts.md#g13) | partial |
| B · P11 ? | R0901 · Default dormancy 180 days. Both settings and analysis use 90 | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts:6-30` `src/resolvers/analysis.resolver.ts:50-52` · `M5` `tests/settings.test.ts` · [G13](gap-prompts.md#g13) | partial |
| B · P11 ? | R0902 · saveSettings success omits ok:true | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts:6-30` `src/resolvers/analysis.resolver.ts:50-52` · `M5` `tests/settings.test.ts` · [G13](gap-prompts.md#g13) | partial |
| B · P11 ? | R0903 · Target project membership in listProjects is not checked | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts:6-30` `src/resolvers/analysis.resolver.ts:50-52` · `M5` `tests/settings.test.ts` · [G13](gap-prompts.md#g13) | partial |
| B · P11 ? | R0904 · Issue type ID must be 1–10 digits. Current limit is 128 | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts:6-30` `src/resolvers/analysis.resolver.ts:50-52` · `M5` `tests/settings.test.ts` · [G13](gap-prompts.md#g13) | partial |
| B · P11 ? | R0905 · listProjects ignores query | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts:6-30` `src/resolvers/analysis.resolver.ts:50-52` · `M5` `tests/settings.test.ts` · [G13](gap-prompts.md#g13) | partial |
| B · P11 ? | R0906 · listSpaces does not normalize not_installed and no_scope in its direct contract | `src/index.ts:36-90` `src/types/resolver-contracts.ts:55-61` `src/engine/settings.ts:6-30` `src/resolvers/analysis.resolver.ts:50-52` · `M5` `tests/settings.test.ts` · [G13](gap-prompts.md#g13) | partial |
| B · P11 ? | R0907 · ProjectSettings schemaVersion 1 | `src/types/domain.ts:219-231` `src/storage/repository.ts:26-44` `src/index.ts:49-69` · `M5` · [G13](gap-prompts.md#g13) | missing |
| B · P11 ? | R0908 · Store updatedBy from verified actor | `src/types/domain.ts:219-231` `src/storage/repository.ts:26-44` `src/index.ts:49-69` · `M5` · [G13](gap-prompts.md#g13) | missing |
| B · P11 ? | R0909 · Use naturalDormancyDays in settings contract | `src/types/domain.ts:219-231` `src/storage/repository.ts:26-44` `src/index.ts:49-69` · `M5` · [G13](gap-prompts.md#g13) | missing |
| B · P11 ? | R0910 · Support confluence.spaceId settings shape | `src/types/domain.ts:219-231` `src/storage/repository.ts:26-44` `src/index.ts:49-69` · `M5` · [G13](gap-prompts.md#g13) | missing |
| B · P11 ? | R0911 · Rank Worth by descending score then key. No sort before return | `src/index.ts:114-166` `src/types/domain.ts:305-320` `static/second-spark/src/pages/ArchivePage.tsx` · `tests/archive.test.ts` `M5` · [G14](gap-prompts.md#g14) | partial |
| B · P11 ? | R0912 · Worth uses stamp equality instead of pass and visible for created records | `src/index.ts:114-166` `src/types/domain.ts:305-320` `static/second-spark/src/pages/ArchivePage.tsx` · `tests/archive.test.ts` `M5` · [G14](gap-prompts.md#g14) | partial |
| B · P11 ? | R0913 · All dormant lacks a dormant-status predicate | `src/index.ts:114-166` `src/types/domain.ts:305-320` `static/second-spark/src/pages/ArchivePage.tsx` · `tests/archive.test.ts` `M5` · [G14](gap-prompts.md#g14) | partial |
| B · P11 ? | R0914 · Non-evaluated detail should return breakdown null. Value is undefined | `src/index.ts:114-166` `src/types/domain.ts:305-320` `static/second-spark/src/pages/ArchivePage.tsx` · `tests/archive.test.ts` `M5` · [G14](gap-prompts.md#g14) | partial |
| B · P11 ? | R0915 · Storage-only getIdeas currently runs Jira searches for visibility | `src/index.ts:114-166` `src/types/domain.ts:305-320` `static/second-spark/src/pages/ArchivePage.tsx` · `tests/archive.test.ts` `M5` · [G14](gap-prompts.md#g14) | partial |
| B · P11 ? | R0916 · Storage-only getIdeaDetail currently reads live Jira for access | `src/index.ts:114-166` `src/types/domain.ts:305-320` `static/second-spark/src/pages/ArchivePage.tsx` · `tests/archive.test.ts` `M5` · [G14](gap-prompts.md#g14) | partial |
| B · P11 ? | R0917 · IdeaListItem chips absent | `src/types/domain.ts:305-320` `static/second-spark/src/components/IdeaFolio.tsx` `src/index.ts:114-150` · `M6` · [G14](gap-prompts.md#g14) | missing |
| B · P11 ? | R0918 · src/resolvers/health.resolver.ts absent. Related logic or tests exist elsewhere | `src/index.ts` `tests/archive.test.ts` `tests/settings.test.ts` · `M5` · [G15](gap-prompts.md#g15) | missing |
| B · P11 ? | R0919 · src/resolvers/settings.resolver.ts absent. Related logic or tests exist elsewhere | `src/index.ts` `tests/archive.test.ts` `tests/settings.test.ts` · `M5` · [G15](gap-prompts.md#g15) | missing |
| B · P11 ? | R0920 · src/resolvers/ideas.resolver.ts absent. Related logic or tests exist elsewhere | `src/index.ts` `tests/archive.test.ts` `tests/settings.test.ts` · `M5` · [G15](gap-prompts.md#g15) | missing |
| B · P11 ? | R0921 · tests/settings.resolver.test.ts absent. Related logic or tests exist elsewhere | `src/index.ts` `tests/archive.test.ts` `tests/settings.test.ts` · `M5` · [G15](gap-prompts.md#g15) | missing |
| B · P11 ? | R0922 · tests/ideas.resolver.test.ts absent. Related logic or tests exist elsewhere | `src/index.ts` `tests/archive.test.ts` `tests/settings.test.ts` · `M5` · [G15](gap-prompts.md#g15) | missing |
| B · P11 ? | R0923 · snoozedCount | `src/index.ts:114-166` `src/types/resolver-contracts.ts` · `tests/archive.test.ts` | done |
| B · P11 ? | R0924 · lastScanAt | `src/index.ts:114-166` `src/types/resolver-contracts.ts` · `tests/archive.test.ts` | done |
| B · P11 ? | R0925 · Listing errors array | `src/index.ts:114-166` `src/types/resolver-contracts.ts` · `tests/archive.test.ts` | done |
| B · P11 ? | R0926 · Dismissed reason and date | `src/index.ts:114-166` `src/types/resolver-contracts.ts` · `tests/archive.test.ts` | done |
| B · P11 ? | R0927 · getIdeaDetail idea and optional proposal and decision | `src/index.ts:114-166` `src/types/resolver-contracts.ts` · `tests/archive.test.ts` | done |
| B · P11 ? | R0928 · Detail diff | `src/index.ts:114-166` `src/types/resolver-contracts.ts` · `tests/archive.test.ts` | done |
| B · P11 ? | R0929 · Detail thenNow | `src/index.ts:114-166` `src/types/resolver-contracts.ts` · `tests/archive.test.ts` | done |
| B · P11 ? | R0930 · Detail freshness | `src/index.ts:114-166` `src/types/resolver-contracts.ts` · `tests/archive.test.ts` | done |
| B · P11 ? | R0931 · Detail evidence | `src/index.ts:114-166` `src/types/resolver-contracts.ts` · `tests/archive.test.ts` | done |
| B · P11 ? | R0932 · Validate the source key as a field before permission lookup and return fieldErrors for invalid keys | `src/index.ts:49-55` `src/engine/settings.ts:15-29` · `M5` · [G13](gap-prompts.md#g13) | partial |
| B · P11 ? | R0933 · Cap displayed candidates at ten per idea | `src/engine/candidates.ts:80` `static/second-spark/src/components/DiffCard.tsx` · `tests/candidates.test.ts` `M6` | done |

### H.1–H.5 · View models

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| H/B · P06 ? | R0934 · ALREADY REVIVED highest priority | `src/engine/proposal-builder.ts:52-79` `src/engine/explanations.ts:4-12` · `tests/score-views.test.ts` `tests/archive.test.ts` | done |
| H/B · P06 ? | R0935 · WORTH REOPENING next for passing score | `src/engine/proposal-builder.ts:52-79` `src/engine/explanations.ts:4-12` · `tests/score-views.test.ts` `tests/archive.test.ts` | done |
| H/B · P06 ? | R0936 · NEEDS A HUMAN REVIEW precedes NEW EVIDENCE for evaluated related work | `src/engine/proposal-builder.ts:52-79` `src/engine/explanations.ts:4-12` · `tests/score-views.test.ts` `tests/archive.test.ts` | done |
| H/B · P06 ? | R0937 · No list score on human review | `src/engine/proposal-builder.ts:52-79` `src/engine/explanations.ts:4-12` · `tests/score-views.test.ts` `tests/archive.test.ts` | done |
| H/B · P06 ? | R0938 · NEW EVIDENCE for later resolution | `src/engine/proposal-builder.ts:52-79` `src/engine/explanations.ts:4-12` · `tests/score-views.test.ts` `tests/archive.test.ts` | done |
| H/B · P06 ? | R0939 · Otherwise no stamp | `src/engine/proposal-builder.ts:52-79` `src/engine/explanations.ts:4-12` · `tests/score-views.test.ts` `tests/archive.test.ts` | done |
| H/B · P06 ? | R0940 · Blocker-free idea with related work must reach Needs a human. Analysis skips evaluation but the predicate requires evaluation.currentRelated | `src/engine/explanations.ts:4-7` `src/resolvers/analysis.resolver.ts:85-95` `src/engine/proposal-builder.ts:52-57` · `P6` `tests/archive.test.ts:93-98` · [G4](gap-prompts.md#g4) | partial |
| H/B · P06 ? | R0941 · Derive display rows from existing components | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0942 · Blocker resolution | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0943 · Structured overlap | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0944 · Recency & momentum | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0945 · Cross-product evidence | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0946 · Readiness | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0947 · Two decimal points | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0948 · Headroom | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0949 · Record-based explanations | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0950 · Gate sentences | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0951 · Row sums equal totalUnrounded | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0952 · Rounded total matches score | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0953 · Jira-only no-space explanation includes maximum 85 | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0954 · Diff rows per blocker | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0955 · Resolved-before-parking note | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0956 · Unavailable note | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0957 · Summary N of M for readable cases | `src/engine/breakdown.ts` `src/engine/explanations.ts` `src/engine/diff.ts` · `tests/breakdown.test.ts` `tests/diff.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0958 · Whole days floor with 86400000 | `src/engine/freshness.ts` · `tests/freshness.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0959 · Unblocked today | `src/engine/freshness.ts` · `tests/freshness.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0960 · Unblocked 1 day ago | `src/engine/freshness.ts` · `tests/freshness.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0961 · Unblocked n days ago | `src/engine/freshness.ts` · `tests/freshness.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0962 · Month and day at 60 days | `src/engine/freshness.ts` · `tests/freshness.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0963 · Unblocked: date unknown | `src/engine/freshness.ts` · `tests/freshness.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0964 · Checked today and relative days | `src/engine/freshness.ts` · `tests/freshness.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0965 · Fresh through day 1 | `src/engine/freshness.ts` · `tests/freshness.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0966 · Aging 2–7 | `src/engine/freshness.ts` · `tests/freshness.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0967 · Stale after day 7 adds Run analysis | `src/engine/freshness.ts` · `tests/freshness.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0968 · Grounded problem and source | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0969 · Original blockers | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0970 · Changes from records | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0971 · Confluence context ≤5 | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0972 · Re-scope title and resolved count | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0973 · Named blocker keys and titles | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0974 · Owner sentence | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0975 · Related overlap if present | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0976 · Decide: reopen, fold into the related work, or close with a note. | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0977 · No effort, date or priority promises | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0978 · Ten entries with +N more | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0979 · Source links | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0980 · Not verified list | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |
| H/B · P06 ? | R0981 · Score line | `src/engine/brief.ts:5-79` · `tests/brief.test.ts` `tests/score-views.test.ts` | done |

### D.8 and H · Custom UI

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| A/B/H · P16–19 ? | R0982 · One bundle for both hosts | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0983 · Hash-free routing | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0984 · Archive | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0985 · IdeaDetail | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0986 · Settings | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0987 · view.getContext | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0988 · Jira extension.project.key | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0989 · Read global.defaultSourceProjectKey when supplied | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0990 · router.open single helper | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0991 · Fallback anchor noopener noreferrer | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0992 · Plain text React nodes | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0993 · No dangerouslySetInnerHTML | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0994 · No direct external fetch or remote fonts in UI source | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0995 · Newsreader Latin woff2 | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0996 · Inter Latin woff2 | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0997 · font-display swap | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0998 · Body .95rem and 1.65 | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R0999 · Muted uppercase metadata | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R1000 · Ink focus outline | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R1001 · Hover lift 2px | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R1002 · Three irregular currentColor mark paths | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R1003 · No gradient, glow, dark surface or chat bubble | `static/second-spark/src/main.tsx` `static/second-spark/src/App.tsx` `static/second-spark/src/bridge/invoke.ts` `static/second-spark/src/hooks/useResolver.ts` `static/second-spark/src/components/IdeaFolioShell.tsx` `static/second-spark/src/components/SparkMark.tsx` `static/second-spark/src/styles/global.css` `static/second-spark/src/styles/motion.css` · `M6` `V` | done |
| A/B/H · P16–19 ? | R1004 · J/C glyph | `static/second-spark/src/components/SourceChip.tsx` · `M6` `V` | done |
| A/B/H · P16–19 ? | R1005 · Key or ID | `static/second-spark/src/components/SourceChip.tsx` · `M6` `V` | done |
| A/B/H · P16–19 ? | R1006 · Title ≤32 characters | `static/second-spark/src/components/SourceChip.tsx` · `M6` `V` | done |
| A/B/H · P16–19 ? | R1007 · Explicit Done/Open/Unknown | `static/second-spark/src/components/SourceChip.tsx` · `M6` `V` | done |
| A/B/H · P16–19 ? | R1008 · Date | `static/second-spark/src/components/SourceChip.tsx` · `M6` `V` | done |
| A/B/H · P16–19 ? | R1009 · Keyboard button | `static/second-spark/src/components/SourceChip.tsx` · `M6` `V` | done |
| A/B/H · P16–19 ? | R1010 · Original, blocker, related and page kinds | `static/second-spark/src/components/SourceChip.tsx` · `M6` `V` | done |
| A/B/H · P16–19 ? | R1011 · Worth reopening tab | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1012 · Needs a human tab | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1013 · All dormant tab | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1014 · Dismissed tab | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1015 · Tablist and arrow keys | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1016 · Run analysis progress | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1017 · Last scan time | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1018 · getIdeas errors | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1019 · runAnalysis errors | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1020 · Retry countdown | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1021 · Snoozed until date only in All | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1022 · Dismissed reason, date and Restore | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1023 · Restore toast | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1024 · Text stamp from server | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1025 · Freshness and stale action | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1026 · Compact diff | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1027 · DEMO DATA chip | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1028 · Numeric thin scale without gauge | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1029 · No dormant ideas found. | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1030 · Load demo data admin only | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1031 · Non-admin explanation | `static/second-spark/src/pages/ArchivePage.tsx` `static/second-spark/src/components/IdeaFolio.tsx` `static/second-spark/src/components/EmptyArchive.tsx` `static/second-spark/src/components/FreshnessBadge.tsx` `static/second-spark/src/components/RevivalStamp.tsx` `static/second-spark/src/components/ErrorRows.tsx` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1032 · Original problem and solution | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1033 · History could not be read. Original state is unverified. | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1034 · When it was parked / Today | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1035 · Stack below 720 px | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1036 · Then and now words | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1037 · OBSERVED with date when present | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1038 · RECONSTRUCTED FROM CHANGELOG | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1039 · INFERRED | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1040 · UNKNOWN | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1041 · Resolution date and by name only when present | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1042 · Unavailable and earlier resolution notes | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1043 · Static connectors | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1044 · Related by shared terms, not proof | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1045 · Summary footer | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1046 · SVG timeline sorted by real dates only | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1047 · Static evidence-backed ThreadMap | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1048 · Ink paths, terracotta historical and sage current nodes | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1049 · Evidence key, available date, excerpt and source | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1050 · Suggested next step | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1051 · Draft and approve actions | `static/second-spark/src/pages/IdeaDetailPage.tsx` `static/second-spark/src/components/DiffCard.tsx` `static/second-spark/src/components/BlockerLedger.tsx` `static/second-spark/src/components/ThenNowTimeline.tsx` `static/second-spark/src/components/ThreadMap.tsx` `static/second-spark/src/components/EvidenceMargin.tsx` `static/second-spark/src/styles/detail.css` · `M6` `tests/archive.test.ts` | done |
| A/B/H · P16–19 ? | R1052 · Confluence and related source chips. DiffCard uses bare RecordLink entries without the shared glyph, 32-character limit or state word | `static/second-spark/src/components/DiffCard.tsx:8-20` `static/second-spark/src/components/SourceChip.tsx` `static/second-spark/src/components/BlockerLedger.tsx` · `M6` · [G4](gap-prompts.md#g4) | partial |
| A/B/H · P16–19 ? | R1053 · Score button aria-haspopup dialog | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1054 · Drawer right min(420px,100%) | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1055 · Scrim | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1056 · Tab focus trap | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1057 · Escape closes | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1058 · Focus restoration | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1059 · Five labels with points, maximum and bar | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1060 · Explanations and headroom | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1061 · G1–G5 sentences | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1062 · Two decimal total and rounds to N | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1063 · Formula | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1064 · No AI model is used | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1065 · Run analysis to see the score. | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1066 · Snooze 30 days | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1067 · Dismiss with three radio reasons | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1068 · Confirm dismissal | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1069 · Restore | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1070 · Undo for 8 seconds | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1071 · Resolver errors inline | `static/second-spark/src/components/SparkScoreMark.tsx` `static/second-spark/src/components/ScoreDrawer.tsx` `static/second-spark/src/styles/detail.css` `static/second-spark/src/components/DecisionControls.tsx` · `M6` `docs/runbook.md:88-98` | done |
| A/B/H · P16–19 ? | R1072 · Plain-text brief preview | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1073 · Destination project | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1074 · Issue type | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1075 · Link type | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1076 · Owner toggle | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1077 · Exact Revisit summary | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1078 · Only dialog sends confirm:true | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1079 · Create follow-up in PROJECT | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1080 · Disable and synchronously guard pending create | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1081 · Edit 1–500 character next step | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1082 · Issue key link | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1083 · Nonfatal link failure and Retry link | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1084 · Evidence changed offers analysis | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1085 · Invalid issue type links settings | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1086 · Validation fields | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1087 · Rate delay | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1088 · Uncertain warns retry checks first | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1089 · Confirmed success stamp | `static/second-spark/src/components/ConfirmFollowUp.tsx` `src/engine/settings.ts` `static/second-spark/src/pages/IdeaDetailPage.tsx` · `M7` `tests/followup.test.ts` | done |
| A/B/H · P16–19 ? | R1090 · Single column ≤640px | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1091 · Read-only source | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1092 · Project typeahead | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1093 · Dependent issue type | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1094 · Symmetric-only picker | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1095 · Warning when none | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1096 · Owner default off | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1097 · None (Jira-only mode) | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1098 · Space disabled with explanation for unavailable access | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1099 · Marked toggle | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1100 · Days range 30–720 | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1101 · Loading state | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1102 · Read-only banner | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1103 · Inline field errors | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1104 · Unsaved marker | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1105 · Save disabled until valid against current client rules | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1106 · Test connection per integration | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1107 · Success toast and return | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1108 · Feedback counts by reason | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1109 · Admin demo controls | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1110 · Typed project confirmation | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1111 · Ordered progress through analysis | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1112 · Snippet Copy | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1113 · Remove demo data confirmation | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |
| A/B/H · P16–19 ? | R1114 · Step errors with code and Resume | `static/second-spark/src/pages/SettingsPage.tsx` `static/second-spark/src/components/SettingsForm.tsx` `static/second-spark/src/styles/settings.css` `static/second-spark/src/components/DemoModePanel.tsx` `static/second-spark/src/components/Toast.tsx` · `M7` `tests/settings.test.ts` `docs/runbook.md:62-67` | done |

### I.1 · Tokens

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| I · P14 ? | R1115 · meta | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1116 · design_system | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1117 · style | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1118 · effects | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1119 · components | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1120 · color.paper = #F5F0E6 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1121 · color.paperLight = #FBF8F1 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1122 · color.paperDeep = #EDE5D7 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1123 · color.surfaceRaised = #FFFCF6 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1124 · color.ink = #292720 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1125 · color.inkSoft = #514D43 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1126 · color.inkMuted = #675F52 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1127 · color.inkFaint = #A29A8C | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1128 · color.line = #D9D0C1 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1129 · color.lineStrong = #BFB39F | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1130 · color.terracotta = #B96343 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1131 · color.terracottaSoft = #E7C5B4 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1132 · color.terracottaInk = #8A4128 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1133 · color.sage = #77836A | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1134 · color.sageSoft = #DDE3D4 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1135 · color.sageInk = #4E5B43 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1136 · color.amber = #C3923F | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1137 · color.amberSoft = #F0DFC0 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1138 · color.amberInk = #6E4E14 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1139 · color.slate = #737C80 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1140 · color.slateSoft = #DFE3E2 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1141 · color.slateInk = #4C5659 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1142 · color.scrim = rgba(41,39,32,0.38) | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1143 · typography.heading = Newsreader, Georgia, serif | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1144 · typography.body = Inter, system-ui, sans-serif | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1145 · typography.bodySize = 0.95rem | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1146 · typography.bodyLineHeight = 1.65 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1147 · typography.metaSize = 0.72rem | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1148 · typography.metaTransform = uppercase | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1149 · typography.metaTracking = 0.06em | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1150 · spacing.0 = 4 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1151 · spacing.1 = 8 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1152 · spacing.2 = 12 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1153 · spacing.3 = 16 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1154 · spacing.4 = 24 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1155 · spacing.5 = 32 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1156 · spacing.6 = 48 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1157 · radius.sm = 5 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1158 · radius.md = 10 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1159 · radius.lg = 15 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1160 · elevation.e0 = none | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1161 · elevation.e1 = 0 2px 5px rgba(53,43,27,.05), 0 12px 28px rgba(53,43,27,.07) | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1162 · elevation.e2 = 0 4px 8px rgba(53,43,27,.07), 0 16px 36px rgba(53,43,27,.10) | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1163 · elevation.e3 = 0 6px 12px rgba(53,43,27,.09), 0 24px 48px rgba(53,43,27,.14) | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1164 · layout.content = 1180 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1165 · layout.sidebar = 220 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1166 · layout.drawer = 420 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1167 · layout.modal = 560 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1168 · layout.settings = 640 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1169 · motion.micro = 120 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1170 · motion.short = 200 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1171 · motion.max = 240 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1172 · motion.stagger = 30 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1173 · motion.ease = cubic-bezier(.22,.61,.36,1) | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1174 · blockerState.resolved = sageSoft, sageInk, Done | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1175 · blockerState.unresolved = terracottaSoft, terracottaInk, Open | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1176 · blockerState.unknown = slateSoft, slateInk, Unknown | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1177 · provenance.observed = 1px solid, inkSoft, OBSERVED | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1178 · provenance.reconstructed = 1px dashed, inkSoft, RECONSTRUCTED FROM CHANGELOG | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1179 · provenance.inferred = 1px dotted, inkSoft, INFERRED | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1180 · provenance.unknown = slateSoft, slateInk, UNKNOWN | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1181 · freshness.fresh = sageInk | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1182 · freshness.aging = inkSoft | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1183 · freshness.stale = amberInk | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1184 · stamp.WORTH REOPENING = terracottaInk | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1185 · stamp.NEW EVIDENCE = sageInk | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1186 · stamp.NEEDS A HUMAN REVIEW = amberInk | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1187 · stamp.ALREADY REVIVED = ink | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1188 · Generate CSS variables | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1189 · .state-* classes | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1190 · .prov-* classes | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1191 · Generate motion TS | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1192 · Reject missing tokens | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1193 · Deterministic regeneration | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1194 · No hex outside tokens.css | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1195 · inkFaint decoration only | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1196 · ink/paper contrast ≥4.5 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1197 · inkSoft/paper contrast ≥4.5 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1198 · inkMuted/paper contrast ≥4.5 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1199 · inkMuted/paperDeep contrast ≥4.5 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1200 · sageInk/sageSoft contrast ≥4.5 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1201 · terracottaInk/terracottaSoft contrast ≥4.5 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1202 · amberInk/amberSoft contrast ≥4.5 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |
| I · P14 ? | R1203 · slateInk/slateSoft contrast ≥4.5 | `design/second-spark.dna.json` `scripts/build-tokens.mjs` `static/second-spark/src/styles/tokens.css` `static/second-spark/src/motion/tokens.ts` · `tests/tokens.test.ts` `V` `M8` | done |

### I.2–I.6 · Motion

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| I · P15 ? | R1204 · MOTION_ENABLED true | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1205 · Guard useReveal | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1206 · Guard useDrawerMotion | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1207 · Guard useStamp | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1208 · GSAP core only | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1209 · useGSAP scoped reversion | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1210 · gsap.matchMedia no-preference | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1211 · Reduced motion has no tweens | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1212 · Each tween ≤240ms | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1213 · Sequences ≤400ms | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1214 · 30ms stagger with final archive slot shared | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1215 · Eight staggered elements maximum | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1216 · 30 simultaneous GSAP elements | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1217 · No GSAP loops | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1218 · Content in DOM before entrance | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1219 · clearProps after completion | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1220 · will-change only on moving drawer | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1221 · First tab mount entrance | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1222 · Cards opacity and y 8→0 in 200ms | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1223 · Right rows fade | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1224 · Connector stroke draw | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1225 · Drawer x24 and opacity 200ms | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1226 · Scrim 160ms | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1227 · Bars scaleX from left 220ms | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1228 · Close 160ms then unmount | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1229 · Immediate reduced-motion close | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1230 · Numbers never count up | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1231 · Confirmed stamp 1.06→1 and opacity 180ms once | `static/second-spark/src/motion/config.ts` `static/second-spark/src/motion/useReveal.ts` `static/second-spark/src/motion/useDrawerMotion.ts` `static/second-spark/src/motion/useStamp.ts` `static/second-spark/src/styles/motion.css` `static/second-spark/src/components/IdeaFolioShell.tsx` · `M8` `V` | done |
| I · P15 ? | R1232 · Left column fade targets only heading | `static/second-spark/src/motion/useReveal.ts:32-48` `static/second-spark/src/components/DiffCard.tsx:30` `static/second-spark/src/components/BlockerLedger.tsx:14-39` `static/second-spark/src/styles/motion.css:1-8` · `M8` · [G16](gap-prompts.md#g16) | partial |
| I · P15 ? | R1233 · Done crossfade lacks outgoing data-previous-chip | `static/second-spark/src/motion/useReveal.ts:32-48` `static/second-spark/src/components/DiffCard.tsx:30` `static/second-spark/src/components/BlockerLedger.tsx:14-39` `static/second-spark/src/styles/motion.css:1-8` · `M8` · [G16](gap-prompts.md#g16) | partial |
| I · P15 ? | R1234 · Animation restricted to transform, opacity and stroke offset. Hover also transitions box-shadow | `static/second-spark/src/motion/useReveal.ts:32-48` `static/second-spark/src/components/DiffCard.tsx:30` `static/second-spark/src/components/BlockerLedger.tsx:14-39` `static/second-spark/src/styles/motion.css:1-8` · `M8` · [G16](gap-prompts.md#g16) | partial |
| I · P15 ? | R1235 · Three local SVG fallbacks | `static/second-spark/src/components/LottieBadge.tsx` `static/second-spark/src/styles/motion.css` · `tests/lottie-colors.test.ts` `M8` | done |
| I · P15 ? | R1236 · 64×64px | `static/second-spark/src/components/LottieBadge.tsx` `static/second-spark/src/styles/motion.css` · `tests/lottie-colors.test.ts` `M8` | done |
| I · P15 ? | R1237 · aria-hidden decorative image | `static/second-spark/src/components/LottieBadge.tsx` `static/second-spark/src/styles/motion.css` · `tests/lottie-colors.test.ts` `M8` | done |
| I · P15 ? | R1238 · Adjacent visible label | `static/second-spark/src/components/LottieBadge.tsx` `static/second-spark/src/styles/motion.css` · `tests/lottie-colors.test.ts` `M8` | done |
| I · P15 ? | R1239 · Pending still working… after 8s | `static/second-spark/src/components/LottieBadge.tsx` `static/second-spark/src/styles/motion.css` · `tests/lottie-colors.test.ts` `M8` | done |
| I · P15 ? | R1240 · JSON palette tests | `static/second-spark/src/components/LottieBadge.tsx` `static/second-spark/src/styles/motion.css` · `tests/lottie-colors.test.ts` `M8` | done |
| I · P15 ? | R1241 · Each JSON ≤8KB | `static/second-spark/src/components/LottieBadge.tsx` `static/second-spark/src/styles/motion.css` · `tests/lottie-colors.test.ts` `M8` | done |
| I · P15 ? | R1242 · Lottie player dependency | `static/second-spark/src/components/LottieBadge.tsx:19-31` `README.md:50-67` · `tests/lottie-colors.test.ts` `M8` | out-of-scope |
| I · P15 ? | R1243 · Player kill-switch read before import | `static/second-spark/src/components/LottieBadge.tsx:19-31` `README.md:50-67` · `tests/lottie-colors.test.ts` `M8` | out-of-scope |
| I · P15 ? | R1244 · Lazy local light player and SVG rendering | `static/second-spark/src/components/LottieBadge.tsx:19-31` `README.md:50-67` · `tests/lottie-colors.test.ts` `M8` | out-of-scope |
| I · P15 ? | R1245 · Destroy player on unmount | `static/second-spark/src/components/LottieBadge.tsx:19-31` `README.md:50-67` · `tests/lottie-colors.test.ts` `M8` | out-of-scope |
| I · P15 ? | R1246 · Resolved plays once ≤600ms | `static/second-spark/src/components/LottieBadge.tsx:19-31` `README.md:50-67` · `tests/lottie-colors.test.ts` `M8` | out-of-scope |
| I · P15 ? | R1247 · Checking loop only pending ≤8s | `static/second-spark/src/components/LottieBadge.tsx:19-31` `README.md:50-67` · `tests/lottie-colors.test.ts` `M8` | out-of-scope |
| I · P15 ? | R1248 · Empty plays once ≤900ms | `static/second-spark/src/components/LottieBadge.tsx:19-31` `README.md:50-67` · `tests/lottie-colors.test.ts` `M8` | out-of-scope |

### Preamble and delivery

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| ? · P20/21 | R1249 · Approximate 250-line split guideline. src/integrations/demo-seed.ts has 312 lines | `src/integrations/demo-seed.ts` · `M2` · [G15](gap-prompts.md#g15) | partial |
| ? · P20/21 | R1250 · Approximate 250-line split guideline. src/integrations/response-guards.ts has 263 lines | `src/integrations/response-guards.ts` · `M2` · [G15](gap-prompts.md#g15) | partial |
| ? · P20/21 | R1251 · Approximate 250-line split guideline. src/storage/repository.ts has 415 lines | `src/storage/repository.ts` · `M2` · [G15](gap-prompts.md#g15) | partial |
| ? · P20/21 | R1252 · Approximate 250-line split guideline. src/types/domain.ts has 341 lines | `src/types/domain.ts` · `M2` · [G15](gap-prompts.md#g15) | partial |
| ? · P20/21 | R1253 · Approximate 250-line split guideline. tests/analysis.test.ts has 351 lines | `tests/analysis.test.ts` · `M2` · [G15](gap-prompts.md#g15) | partial |
| ? · P20/21 | R1254 · Approximate 250-line split guideline. tests/demo-seed.test.ts has 340 lines | `tests/demo-seed.test.ts` · `M2` · [G15](gap-prompts.md#g15) | partial |
| ? · P20/21 | R1255 · No UI Kit | `src/index.ts` `manifest.yml` `package.json` · `M1` `M2` | done |
| ? · P20/21 | R1256 · Excluded file absent src/rovo.ts | `src/index.ts` `manifest.yml` `package.json` · `M1` `M2` | done |
| ? · P20/21 | R1257 · Excluded file absent src/integrations/teamwork-graph.client.ts | `src/index.ts` `manifest.yml` `package.json` · `M1` `M2` | done |
| ? · P20/21 | R1258 · Excluded file absent src/types/teamwork-graph.ts | `src/index.ts` `manifest.yml` `package.json` · `M1` `M2` | done |
| ? · P20/21 | R1259 · Excluded file absent schemas/signal.schema.json | `src/index.ts` `manifest.yml` `package.json` · `M1` `M2` | done |
| ? · P20/21 | R1260 · Excluded file absent src/engine/similarity.ts | `src/index.ts` `manifest.yml` `package.json` · `M1` `M2` | done |
| ? · P20/21 | R1261 · Excluded file absent src/engine/signal-strength.ts | `src/index.ts` `manifest.yml` `package.json` · `M1` `M2` | done |
| ? · P20/21 | R1262 · Excluded file absent src/engine/candidate-generator.ts | `src/index.ts` `manifest.yml` `package.json` · `M1` `M2` | done |
| ? · P20/21 | R1263 · Product statement | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1264 · Deterministic engine | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1265 · Blocker-resolution model | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1266 · No LLM in scoring stated | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1267 · Graph and MCP exclusions stated | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1268 · Install steps | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1269 · Manual E.2 order | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1270 · Load demo data flow | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1271 · Test commands | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1272 · Verified runtime line exists | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1273 · Verification notes cover runtime ID | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1274 · Verification notes cover blank layout | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1275 · Verification notes cover entity syntax | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1276 · Verification notes cover Confluence module | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1277 · Verification notes cover FAIL_IF_EXISTS | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1278 · Verification notes cover createmeta alternatives | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1279 · Verification notes cover changelog values and author | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1280 · Verification notes cover Confluence cursor | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1281 · Verification notes cover transition screen | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1282 · Verification notes cover link direction | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1283 · Verification notes cover components | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1284 · Verification notes cover router.open | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1285 · Verification notes cover resolver timeout | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1286 · Verification notes cover personal data | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1287 · Verification notes cover CSP | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1288 · Verification notes cover unmeasured seed time | `README.md` `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1289 · Token hash and git diff | `scripts/predeploy-check.sh` `package.json` · `V` `M9` | done |
| ? · P20/21 | R1290 · npm run verify succeeded | `scripts/predeploy-check.sh` `package.json` · `V` `M9` | done |
| ? · P20/21 | R1291 · Build asset listing | `scripts/predeploy-check.sh` `package.json` · `V` `M9` | done |
| ? · P20/21 | R1292 · Gzip measurements | `scripts/predeploy-check.sh` `package.json` · `V` `M9` | done |
| ? · P20/21 | R1293 · URL review | `scripts/predeploy-check.sh` `package.json` · `V` `M9` | done |
| ? · P20/21 | R1294 · eval and new Function review | `scripts/predeploy-check.sh` `package.json` · `V` `M9` | done |
| ? · P20/21 | R1295 · Hex scan | `scripts/predeploy-check.sh` `package.json` · `V` `M9` | done |
| ? · P20/21 | R1296 · Forge lint invoked | `scripts/predeploy-check.sh` `package.json` · `V` `M9` | done |
| ? · P20/21 | R1297 · Motion JS 30,703 B gzip ≤80KB | `scripts/predeploy-check.sh` `package.json` · `V` `M9` | done |
| ? · P20/21 | R1298 · All JS 151,018 B gzip ≤220KB | `scripts/predeploy-check.sh` `package.json` · `V` `M9` | done |
| ? · P20/21 | R1299 · Fonts 106,452 B ≤160KB | `scripts/predeploy-check.sh` `package.json` · `V` `M9` | done |
| ? · P20/21 | R1300 · Badge JSON 2,871 / 3,620 / 4,344 B each ≤8KB | `scripts/predeploy-check.sh` `package.json` · `V` `M9` | done |
| ? · P20/21 | R1301 · Mock seeded analysis places idea under Worth | `src/index.ts` `tests/smoke/flow.smoke.test.ts` `tests/smoke/resolvers.smoke.test.ts` · `tests/smoke/flow.smoke.test.ts` `tests/smoke/resolvers.smoke.test.ts` | done |
| ? · P20/21 | R1302 · Analysis to feed to detail to proposal | `src/index.ts` `tests/smoke/flow.smoke.test.ts` `tests/smoke/resolvers.smoke.test.ts` · `tests/smoke/flow.smoke.test.ts` `tests/smoke/resolvers.smoke.test.ts` | done |
| ? · P20/21 | R1303 · Confirm, retry and single issue | `src/index.ts` `tests/smoke/flow.smoke.test.ts` `tests/smoke/resolvers.smoke.test.ts` · `tests/smoke/flow.smoke.test.ts` `tests/smoke/resolvers.smoke.test.ts` | done |
| ? · P20/21 | R1304 · Jira-only smoke | `src/index.ts` `tests/smoke/flow.smoke.test.ts` `tests/smoke/resolvers.smoke.test.ts` · `tests/smoke/flow.smoke.test.ts` `tests/smoke/resolvers.smoke.test.ts` | done |
| ? · P20/21 | R1305 · npm install --global @forge/cli@latest | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1306 · forge create outside checkout and paste app ID | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1307 · forge lint | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1308 · forge deploy -e development and runtime fallback | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1309 · forge install Jira development | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1310 · forge install Confluence development | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1311 · Frozen scopes and upgrade warning | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1312 · Seed and E.5 checklist | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1313 · Double-click once | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1314 · Reload and retry same key | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1315 · Link denial versus recovery | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1316 · No original edits or comments | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1317 · forge deploy -e production | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1318 · Sharing enabled instructions | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1319 · Jira and Confluence selected | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1320 · Copy link with licensing off | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1321 · Separate site admin clean install instructions | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1322 · Fresh session and both hosts | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1323 · Configure project and space | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1324 · Verify score, creation and links | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1325 · Disable Confluence and rerun | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1326 · Dec 22 Cairo 16:00 freeze | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1327 · 19:00 submit | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1328 · 22:00 deadline | `docs/runbook.md` · `M9` | done |
| ? · P20/21 | R1329 · Verify live Jira and Confluence development installs | `README.md:67-82` `docs/runbook.md:41-110` · `M9` · [G9](gap-prompts.md#g9) | partial |
| ? · P20/21 | R1330 · Check layout and routing on both hosts | `README.md:67-82` `docs/runbook.md:41-110` · `M9` · [G9](gap-prompts.md#g9) | partial |
| ? · P20/21 | R1331 · Provision entities, indexes, snapshots and conditional writes | `README.md:67-82` `docs/runbook.md:41-110` · `M9` · [G9](gap-prompts.md#g9) | partial |
| ? · P20/21 | R1332 · Validate response shapes against live services | `README.md:67-82` `docs/runbook.md:41-110` · `M9` · [G9](gap-prompts.md#g9) | partial |
| ? · P20/21 | R1333 · Verify first component, transition screens and link direction | `README.md:67-82` `docs/runbook.md:41-110` · `M9` · [G9](gap-prompts.md#g9) | partial |
| ? · P20/21 | R1334 · Measure live seed time and resolver timeouts | `README.md:67-82` `docs/runbook.md:41-110` · `M9` · [G9](gap-prompts.md#g9) | partial |
| ? · P20/21 | R1335 · Run live E.5 including duplicate and recovery cases | `README.md:67-82` `docs/runbook.md:41-110` · `M9` · [G9](gap-prompts.md#g9) | partial |
| ? · P20/21 | R1336 · Verify router.open and fallback anchor | `README.md:67-82` `docs/runbook.md:41-110` · `M9` · [G9](gap-prompts.md#g9) | partial |
| ? · P20/21 | R1337 · Live iframe CSP, reduced motion and no external requests | `README.md:67-82` `docs/runbook.md:41-110` · `M9` · [G9](gap-prompts.md#g9) | partial |
| ? · P20/21 | R1338 · Review actual display-name handling before sharing | `README.md:67-82` `docs/runbook.md:41-110` · `M9` · [G9](gap-prompts.md#g9) | partial |
| ? · P20/21 | R1339 · Production deployed | `docs/runbook.md:112-131` `README.md:82` · `M9` · [G10](gap-prompts.md#g10) | partial |
| ? · P20/21 | R1340 · Sharing enabled for both products beyond organization | `docs/runbook.md:112-131` `README.md:82` · `M9` · [G10](gap-prompts.md#g10) | partial |
| ? · P20/21 | R1341 · No app licensing verified | `docs/runbook.md:112-131` `README.md:82` · `M9` · [G10](gap-prompts.md#g10) | partial |
| ? · P20/21 | R1342 · Working installation link | `docs/runbook.md:112-131` `README.md:82` · `M9` · [G10](gap-prompts.md#g10) | partial |
| ? · P20/21 | R1343 · Separate site-admin clean-install test including Jira-only rerun | `docs/runbook.md:112-131` `README.md:82` · `M9` · [G10](gap-prompts.md#g10) | partial |
| ? · P20/21 | R1344 · Submission checklist for a public video | `docs/runbook.md:133-143` `README.md:3-13` · `M9` · [G11](gap-prompts.md#g11) | missing |
| ? · P20/21 | R1345 · Duration under five minutes | `docs/runbook.md:133-143` `README.md:3-13` · `M9` · [G11](gap-prompts.md#g11) | missing |
| ? · P20/21 | R1346 · Show real records in video | `docs/runbook.md:133-143` `README.md:3-13` · `M9` · [G11](gap-prompts.md#g11) | missing |
| ? · P20/21 | R1347 · Public playable video evidence | `docs/runbook.md:133-143` `README.md:3-13` · `M9` · [G11](gap-prompts.md#g11) | missing |
| ? · P20/21 | R1348 · Verify final submission description claims and tested link together | `README.md:9-13` `docs/runbook.md:133-143` · `M9` · [G11](gap-prompts.md#g11) | partial |
| ? · P20/21 | R1349 · Reserved v1 second-spark-signal label stripped by prefix | `src/engine/extract.ts:184` · `M4` | done |

### Source coverage

| Page | Requirement | Implementation and evidence | Status |
|---|---|---|---|
| 1–51 ? | R1350 · Reconcile all 51 PDF pages including original conflict language, exact page citations and requirements absent from the pack | `README.md:76` · `M9` · [G1](gap-prompts.md#g1) | missing |

## Offline limitations

- **Primary source** · Both PDF aliases unavailable. Exact pages, PDF-only requirements and exact H/D fields await the 51 pages. The supplied Markdown resolves the six pack conflicts.
- **History** · No tracked files or reachable commits. Working-tree pattern searches cannot prove historical absence of secrets.
- **Forge** · Missing authentication and placeholder UUID prevent runtime confirmation, authenticated manifest acceptance, entity provisioning, conditional write behavior, live scope consent and timeout measurement.
- **Live products** · Mocks cannot establish actual payloads, permission behavior, indexing delays, workflow direction, end-to-end deduplication, seed times or original-issue invariance.
- **Browser** · Actual CSP, network destinations, bridge navigation, reduced motion and keyboard behavior require the installed iframe. Bundled URL strings alone do not prove network requests.
- **Release** · No production configuration, separately tested install link, real-record public video, final description or organizational privacy determination available for inspection.

