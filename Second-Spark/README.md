# Second Spark

Second Spark helps a Jira team decide whether to revisit a parked idea. It compares the blockers at parking with their current state, shows the supporting records, and drafts a linked follow-up for a person to confirm. The original issue is never edited or commented on by the follow-up flow. Confluence can add evidence from one selected space.

Verified runtime: pending

The manifest selects `nodejs24.x` with 512 MB. Local manifest validation and the mocked tests are complete. Authenticated lint, deployment, live seeding and a separate-admin clean install are outstanding. See [Verification notes](#verification-notes) and the [release runbook](docs/runbook.md).

## How a recommendation works

The deterministic engine uses the source records and an explicit analysis time. The blocker-resolution model distinguishes observed snapshots, reconstructed history, inferred states and unknowns. A blocker already resolved before parking earns no resolution credit. Shared terms suggest records to review and do not earn points. There is no LLM in scoring. Graph and MCP are not included.

Formula 2.0 assigns up to 40 points for blocker resolution and 15 each for structural overlap, momentum, cross-product evidence and readiness. The five gates require a provable open blocker at parking, one such blocker now resolved, linked signals, no suppression and at least 60 points. Unreadable history blocks the resolution gate. Jira-only mode gives zero cross-product points and has an 85-point ceiling.

A confirmed write checks permissions and live evidence, searches for `spark-proposal-<proposalId>`, then conditionally claims the draft before creating. A retry after an ambiguous create searches the original target. Without a unique match it returns `UNCERTAIN` and does not post again. **Retry link** only checks or repairs the link.

## Install and test

Use Git, Bash, npm and a supported local Node version such as 22 or 24. Install each package from its own directory. From the repository root run

```sh
npm ci
(cd static/second-spark && npm ci)
npm run verify
```

`npm run verify` regenerates the design tokens, checks TypeScript, runs Vitest and builds the UI in `static/second-spark/build`. Edit tokens in `design/second-spark.dna.json` and commit both generated outputs. For individual checks use

```sh
npm test
npx vitest run tests/smoke/resolvers.smoke.test.ts tests/smoke/flow.smoke.test.ts
npm run build:ui
bash scripts/predeploy-check.sh
```

The last command checks token drift, runs verification, lists and measures assets, scans for URLs, dynamic code and stray color literals, then runs `forge lint`. URL and dynamic-code matches require inspection. An unregistered app, failed lint or exceeded budget leaves a nonzero exit status.

For a new Forge installation, follow [steps 1–3](docs/runbook.md#1-register-the-app). Install the CLI, create the app outside this checkout, copy its full app ID to the marked manifest entry, lint, deploy development and install Jira first. Connect Confluence on the same site for the full demo. Keep the five scopes frozen.

## Demo setup (E.2)

Use an isolated Jira project with a workflow that allows Done transitions. In **Settings**, choose a follow-up project and a non-subtask issue type also usable in the source project. Select a symmetric link type if available. Enable **Include marked ideas** and save. Unmarked ideas still require at least 90 inactive days even when the selected threshold is lower.

An administrator can open **Load demo data** from the empty Archive or Settings. Type the exact source project key. This creates seven real Jira issues. The panel runs **create → park → unblock → current → Run analysis**. It records progress, reports the failing step and code, and offers Resume. A completed seed can be revisited from Settings. Copy the snippet into a page in the configured Confluence space, publish it after parking, wait for the 60-second scan interval and run analysis again.

For a manual seed, create and link the two ideas and three blockers first. Park the ideas, wait at least 1.5 seconds, resolve only the main pair, then add the related and unrelated issues. The [E.2 table](docs/runbook.md#4-seed-and-check-development) gives the exact titles, labels and order. Use actual Jira keys throughout.

**Remove demo data** requires admin access, delete permission and typed confirmation. It permanently deletes matching issues labelled `second-spark-demo` in the source project and refuses more than 20. Review the matches first. Follow-ups and manually published pages are separate.

## Local results

On 21 December 2026, `npm run verify` passed 214 tests across 31 files and built the UI. Four smoke tests exercised all 20 resolver names against mocked Forge services. The stateful flows seeded seven issues, found only the main idea under Worth reopening, returned 90 with one Confluence page and 82 in Jira-only mode, and created one follow-up across concurrent confirmation, reload and retry. These tests use a simulated clock and an in-memory store.

The following are project budgets. Forge platform limits are separate. The script uses decimal KB, raw font and JSON sizes, and sums gzip level 9 per JavaScript file.

| Asset | Measured bytes | Target |
| --- | ---: | ---: |
| All production JavaScript, including lazy chunks | 151,018 | 220 KB |
| Isolated motion JavaScript | 30,703 | 80 KB |
| Bundled fonts | 106,452 | 160 KB |
| blocker-resolved.json | 2,871 | 8 KB |
| checking.json | 3,620 | 8 KB |
| empty-archive.json | 4,344 | 8 KB |

The motion estimate is a separate in-memory Vite build of the hooks and badge with shared React externalized. Do not add it to the production total. With Lottie it measured 81,796 bytes. The release retains GSAP and static SVG badges. The three JSON originals remain for palette and size checks only. The build scan found library URLs and XML namespaces, no matching dynamic-code calls and no stray source hex colors. Check actual iframe requests separately.

## Verification notes

| Area | Evidence and remaining checks |
| --- | --- |
| Runtime and app ID | Forge CLI 12.22.0 previously rejected `nodejs26.x`. Its local manifest validator accepted `nodejs24.x`. The all-zero UUID is a placeholder. The latest `forge lint` attempt stopped at “Not logged in”. Authenticated lint not run. Record a verified value only after development deployment succeeds. Local Node 20.18 produced engine warnings and npm reported React peer warnings. |
| B.6 #2 · Layout | `layout: blank` is configured. Check actual Jira padding, focus and scrolling in the iframe. |
| B.6 #3 · Entities | Three entities and five indexes are declared. The local validator required ranges on named indexes, so by-status uses updatedAt and by-state uses createdAt. Check provisioning, index queries, snapshot appends and conditional state changes on Forge. |
| B.6 #4 · Confluence | The global page shares the resource and resolver. Jira is required and Confluence optional. Whether this module is required for this setup, its route and project-context fallback need a real install. |
| Lock and duplicates | `LOCK_SUPPORTED=false`. Do not enable the extra `FAIL_IF_EXISTS` lock before testing it on the intended key. Label reconciliation and conditional transactions passed mocks. Live consistency and simultaneous invocations remain unverified. |
| Response shapes | Confirm Jira createmeta `issueTypes` or `values`, changelog `values` and optional author, status categories, and Confluence `_links.next` cursors, storage and `version.createdAt`. The D.7, H.2 and H.3 fields are provisional where the original field definitions were missing. |
| Workflow | Verify first Done transition, whether the screen offers resolution, allowed values for Won't Do and Done, and the optional In Progress transition. Check Blocks direction from both records, symmetric follow-up links, the first available project component and the no-component case. |
| Navigation | Test `router.open` for Jira and Confluence from both hosts, including relative paths and the fallback anchor. |
| Timing | Live seed time **unmeasured**. Time each of the four separate seed calls and analysis against the resolver timeout. Record elapsed time, rate limits and retries in the runbook. A simulated 1.5-second wait is not a live timing result. |
| Personal data | Blocker author display names and account IDs can be stored and copied into proposals. Review retention, access, reporting, refresh and erasure against [Atlassian’s user privacy guidance](https://developer.atlassian.com/platform/forge/user-privacy-guidelines/). No reporting or erasure workflow was verified. Resolve this before sharing real personal data. |
| Motion and CSP | Static SVGs replace the player. Test GSAP, reduced motion, bundled fonts, network activity and CSP in the installed Forge iframe. Local Chrome checks use a mocked bridge. |
| Release | Developer Console sharing, the generated installation link and the clean install with a separate site admin have not been exercised. Follow [steps 5–7](docs/runbook.md#5-production-and-sharing). |
