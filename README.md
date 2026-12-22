<div align="center">

# Second Spark

**Good ideas are often parked for reasons that stop being true.<br>Second Spark notices when that happens.**

An Atlassian Forge app for Jira and Confluence<br>
Built for [Codegeist 2026: Build with context. Ship with confidence.](https://codegeist2026.devpost.com/) ([Official Rules](https://codegeist2026.devpost.com/rules))

[![Install Second Spark](https://img.shields.io/badge/Install_App-Atlassian_Forge-0052CC?style=for-the-badge&logo=atlassian)](https://developer.atlassian.com/console/install/24455e84-d7e9-4eb9-b6c0-406d14557c85?signature=AYABeIJ6KC97MPlrEybGYUKyUJMAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB337cKxFRax3w2GJflUU3IwAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE1QzpZzlu%2BZiawB7wIBEIA7RdzUyP5APddVj7tOv72VwWyB7c12diJPPQ6X8AuL6S7qZBeN3wR1AME40SmyD0eVbm%2FlDkDyGk3SalkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHVNWBuT7EU2eSCKvT6OVPrAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMOCwMSHsHaBs%2BNFhxAgEQgDuk7I88jrIvCFdGSSzyE6KtEPskQ89G04BFmLqMAMwNi5CD2CnkfDTTp5KO8JqfqYVwkD053CzjHn6JkgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAVggQ%2BA9EvU6OO6MdH3sZ8QAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAw9Gb91Ma7j7eirM%2BwCARCAOwj0DN2LYmtbLjBBJuF%2F0hEOUlcmPtDQXcKu8a148TEXtZren%2F2WzKA6GtI%2FWw7YoqvCLhfrVGoNBP3lAgAAAAAMAAAQAAAAAAAAAAAAAAAAAJiM0JULg6BKKSpXud5dViz%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKAhV3YNdIn0YqpPhV%2F4SVfrqU0v%2FgIVsuBSMjPyNN1tPyC1tsKaPl1WO7IWQil8nXzULecGJ6JXNfja8RXXcMvOyo%3D&product=jira&product=confluence)
</div>

---

A team parks an idea because something it depends on is not ready. Months later that work is finished, but nobody goes back to check. Second Spark does the checking:

1. **Finds** the ideas your team set aside.
2. **Compares** what blocked each one then with where it stands now.
3. **Explains** its recommendation with a score and links to the evidence.
4. **Drafts** a follow-up issue, which is created only when a person confirms it.

No LLM and no guesswork in the scoring: the rules are fixed, open to inspection, and say when something is unknown.

Verified runtime: pending

## Contents

- [The problem](#the-problem)
- [An example](#an-example)
- [Try it in five steps](#try-it-in-five-steps)
- [How it works](#how-it-works)
- [Getting started](#getting-started)
- [Hackathon](#hackathon)
- [Project status](#verification-notes)

## The problem

A team has a promising idea, but something stands in the way: a missing platform feature, an undecided format, a dependency owned by someone else. The issue is closed or set aside. Months later the obstacle is gone, but nobody connects the two. The people who remember the idea may have moved on, and the backlog is too large to reread.

The result is lost work: ideas that are now feasible stay buried, or are proposed again from scratch without their history.

## What Second Spark does

It is meant for product owners, team leads and anyone who maintains a Jira backlog. It does not decide for the team or reopen anything on its own.

## An example

This is the scenario in the built-in demo.

**The idea.** *Offline diagnostics for field technicians.* Technicians cannot troubleshoot without a network connection. The proposal is to save diagnostics locally and export them when the connection returns.

**Why it was parked.** It depended on two pieces of work that were not done:

- Local data store for mobile app
- Diagnostic content export format

**What changes.** Both blockers are completed. A related item, *Offline diagnostic packet for mobile field teams*, appears. Optionally, a Confluence page published afterwards mentions the resolved work.

**What Second Spark reports.** The idea appears under **Worth reopening** with these reference scores:

| Component | With Confluence | Jira only |
| --- | ---: | ---: |
| Blocker resolution | 40 | 40 |
| Structural overlap | 13 | 13 |
| Momentum | 14.25 | 14.25 |
| Cross-product evidence | 7.5 | 0 |
| Readiness | 15 | 15 |
| **Total (rounded)** | **90** | **82** |

The demo also includes a control idea whose blocker stays open, and an unrelated issue. Neither should be recommended. Live scores depend on actual dates, components, labels and workflow.

## Try it in five steps

After installing the app on a test site with Jira (and optionally Confluence):

1. Create a project whose workflow allows transitions to Done, with issue linking enabled.
2. Open **Second Spark > Settings**, choose the follow-up project, issue type and link type, enable **Include marked ideas**, and save.
3. Choose **Load demo data** and type the project key. This creates seven real issues and runs the analysis.
4. Open *Offline diagnostics for field technicians* under **Worth reopening** and review the blockers, score and sources.
5. Draft a follow-up, confirm it, and open the new issue in Jira.

Permissions needed and cleanup are covered under [Demo data](#demo-data).

## Using the app

1. **Run analysis** on a project from the Idea archive.
2. **Browse the results** in four views: *Worth reopening*, *Needs a human*, *All dormant* and *Dismissed*.
3. **Open an idea** to compare blockers then and now, follow the source links and inspect the score.
4. **Decide.** Snooze it for 30 days, dismiss it as outdated, a duplicate or not a priority, or draft a follow-up. An idea dismissed as not a priority can return if a blocker is resolved afterwards.
5. **Review and confirm.** The brief sets out the problem, original blockers, what changed, Confluence context, a suggested next step, sources and anything not verified. You can edit the next step. Nothing is created in Jira until you confirm.

## How it works

```mermaid
flowchart TD
    A[Find parked issues] --> B[Extract problem, solution and blockers]
    B --> C[Compare blockers then and now]
    C --> D[Gather related work and Confluence pages]
    D --> E[Score and apply gates]
    E --> F[Person reviews the evidence]
    F --> G[Confirmed follow-up is created and linked]
```

Scoring is deterministic: the same records and analysis time give the same result. No LLM is involved, and Graph and MCP integrations are not included. One run analyzes up to 25 dormant ideas and reports when that limit is reached.

### 1. Finding parked ideas

An issue qualifies if it carries the `second-spark-dormant` label, or if it is in the Done status category and has been inactive for the configured period (never less than 90 days). Ideas labelled `second-spark-rejected` are suppressed.

### 2. Reconstructing the past

Jira shows the present, so the app works out what was true when the idea was parked, and says how it knows:

| Basis | Meaning |
| --- | --- |
| Observed | A snapshot saved by an earlier analysis shows the blocker was open |
| Reconstructed | Derived from the parking and resolution dates |
| Inferred | The blocker is still open, but no earlier record exists |
| Unknown | The records do not support a conclusion |

A blocker already resolved before parking earns no credit: it cannot have been the reason.

### 3. Scoring

| Component | Maximum | What it measures |
| --- | ---: | --- |
| Blocker resolution | 40 | Share of provable blockers now resolved |
| Structural overlap | 15 | Components and labels shared with resolved blockers and related work |
| Momentum | 15 | Strength of recent signals, with a 45-day half-life |
| Cross-product evidence | 15 | Confluence pages updated after parking that cite the relevant issues (two earn full marks) |
| Readiness | 15 | All blockers resolved, an owner assigned and a well-structured description |

Below 60 is *quiet*, 60 to 74 *promising*, and 75 or more *strong*. In Jira-only mode the maximum is 85. A separate confidence value reflects how complete and reliable the evidence is.

### 4. Gates

A high score is not enough. All five conditions must hold:

1. At least one blocker was provably open when the idea was parked.
2. At least one such blocker is now resolved, and the history is readable.
3. There are supporting signals, each linked to a source.
4. The idea is not snoozed, dismissed or rejected.
5. The score is at least 60.

### 5. Creating the follow-up

The app rechecks permissions and live evidence, searches for the label `spark-proposal-<proposalId>` to avoid duplicates, and claims the draft before creating the issue. If the outcome of a request is ambiguous and no unique match is found, it reports `UNCERTAIN` and does not create another. **Retry link** only checks or repairs the link. The original issue is not edited or commented on, though Jira may show the new link on it.

## Writing ideas it can read

Existing issues work, but a consistent description gives better results:

```text
Problem
Field technicians cannot troubleshoot without a network connection.

Proposed solution
Save diagnostics locally and export them when the connection returns.

Blocked by
DEMO-2 and DEMO-3
```

- Use headings such as **Problem**, **Proposed solution**, **Blocked by** and **Why shelved**. Common alternatives such as *Background*, *Approach* and *Dependencies* are recognized.
- Record blockers with Jira "is blocked by" links, or cite their issue keys in the blockers section.
- Add `second-spark-dormant` to mark an idea as parked.
- Use components and labels consistently, since they drive structural overlap.

## Design principles

- **Evidence before opinion.** Recommendations link to their source records.
- **Honest uncertainty.** Inferred and unknown states are labelled, and unreadable history blocks the resolution gate.
- **A person decides.** No follow-up is created without confirmation.
- **Predictable results.** Rules are fixed and can be inspected. Shared words may suggest records to review but earn no points.

## Architecture

| Layer | Technology |
| --- | --- |
| Platform | Atlassian Forge (`nodejs24.x`, 512 MB) |
| Backend | TypeScript, Forge Resolver |
| Storage | Forge custom entities (ideas, snapshots, proposals) and key-value storage |
| Interface | React 19, Vite, GSAP |
| Tests | Vitest, Ajv for schema validation |

```text
src/
  engine/          Extraction, scoring, visibility and proposal logic
  integrations/    Jira and Confluence clients, response guards, demo seed
  resolvers/       Forge resolver handlers
  storage/         Repository, keys, schemas and migrations
  types/           Shared type definitions
static/second-spark/   User interface
schemas/               JSON schemas
design/                Design token source
scripts/               Token generation and predeploy checks
tests/                 Unit and smoke tests
docs/                  Release runbook and audit notes
manifest.yml           Forge app manifest
```

## Getting started

### Prerequisites

- Git, Bash and npm
- Node.js 22 or 24
- For deployment: the Forge CLI, an Atlassian account and a Jira Cloud site (plus Confluence for the full demo)

### Install and build

The backend and the interface are separate packages. From the repository root:

```sh
npm ci
(cd static/second-spark && npm ci)
npm run verify
```

`npm run verify` regenerates design tokens, type-checks, runs the tests and builds the interface into `static/second-spark/build`.

### Deploy

The app ID in `manifest.yml` is a placeholder. Register your own app first, from a directory **outside** this checkout:

```sh
npm install --global @forge/cli@latest
forge login
forge create
```

Copy the full generated `app.id` into the marked field in `manifest.yml`. Then, from the repository root:

```sh
bash scripts/predeploy-check.sh
forge lint
forge deploy -e development
forge install --site SITE --product jira --environment development
forge install --site SITE --product confluence --environment development
```

Replace `SITE` with your site hostname. The Confluence installation is optional. See the [release runbook](docs/runbook.md) for production, sharing and troubleshooting.

## Configuration

Open **Second Spark > Settings** in a Jira project.

| Setting | Notes |
| --- | --- |
| Dormancy period | 30 to 720 days, default 180. Unmarked issues still need at least 90 inactive days. |
| Include marked ideas | Includes issues labelled `second-spark-dormant`. Enabled by default. |
| Follow-up project and issue type | The issue type must not be a subtask. |
| Link type | Must be symmetric, such as `Relates`. |
| Confluence space | One space, or **None** for Jira-only mode. |

Saving settings requires project administration permission.

## Demo data

Use an isolated project whose workflow allows transitions to Done. These actions create real Jira issues.

1. Configure the settings above and enable **Include marked ideas**.
2. As an administrator, choose **Load demo data** from the empty Archive or from Settings.
3. Type the exact project key to confirm. Seven issues are created, parked and unblocked, and analysis runs. A failed step can be resumed.
4. For Confluence evidence, paste the provided snippet into a page in the configured space, publish it after parking, wait at least 60 seconds and run analysis again.

**Remove demo data** permanently deletes issues labelled `second-spark-demo` in the source project. It requires admin access, delete permission and typed confirmation, and refuses to act on more than 20 matches. Review the matches first. Follow-up issues and Confluence pages are not removed. Manual seeding is described in the [runbook](docs/runbook.md#4-seed-and-check-development).

## Testing

| Command | Purpose |
| --- | --- |
| `npm test` | All tests |
| `npx vitest run tests/smoke` | Smoke tests against mocked Forge services |
| `npm run typecheck` | Backend type check |
| `npm run build:ui` | Interface type check and build |
| `bash scripts/predeploy-check.sh` | Token drift, verification, asset budgets, source scans and `forge lint` |

As recorded on 21 December 2026, `npm run verify` passed 214 tests in 31 files and built the interface. These results use mocked services, a simulated clock and in-memory storage, and do not establish behavior on a live site.

Design tokens are edited in `design/second-spark.dna.json`. Commit both generated outputs with the change.

## Permissions and data

| Scope | Purpose |
| --- | --- |
| `storage:app` | Store app records and settings |
| `read:jira-work` | Read issues, history and project configuration |
| `write:jira-work` | Create follow-ups and links, and manage demo data |
| `read:page:confluence` | Read pages for evidence |
| `read:space:confluence` | List spaces for selection |

Changing scopes after installation requires `forge install --upgrade` and renewed administrator consent.

**Personal data:** blocker author display names and account IDs can be stored and copied into proposals. No reporting or erasure workflow has been verified. Review retention and access against [Atlassian's user privacy guidance](https://developer.atlassian.com/platform/forge/user-privacy-guidelines/) before using real personal data.

## Verification notes

The build and mocked tests are complete. Authenticated lint, deployment, live seeding and a clean install by a separate administrator are still outstanding.

| Area | Outstanding checks |
| --- | --- |
| Runtime | The manifest validator accepted `nodejs24.x` after `nodejs26.x` was rejected. Authenticated lint and deployment have not run. Local Node 20.18 produced engine warnings, and npm reported React peer warnings. |
| Layout | Jira padding, focus and scrolling with `layout: blank`. |
| Storage | Entity and index provisioning, queries and conditional writes on Forge. |
| Concurrency | `LOCK_SUPPORTED=false`. Duplicate protection passed mocked tests only; do not enable the extra lock before testing it. |
| API responses | Live Jira and Confluence response shapes, including issue types, changelogs and pagination cursors. |
| Workflow | Transitions, resolutions, link direction and component handling. |
| Navigation | Links to Jira and Confluence from both pages. |
| Performance | Live seed and analysis timing against resolver timeouts. |
| Security and accessibility | Content security policy, network requests, fonts and reduced motion in the Forge iframe. |
| Release | Sharing link, and clean installation by a separate site administrator. |

## Hackathon

Second Spark is a project for **Codegeist 2026: Build with context. Ship with confidence.** (the "Hackathon").

| Hackathon requirement | How Second Spark addresses it |
| --- | --- |
| Built on Atlassian Forge | Defined in `manifest.yml` with a Forge function, custom UI and Forge storage |
| Integrates an Atlassian product | Jira (required) and Confluence (optional) |
| Theme: context | Connects a parked idea to its blockers, their history, related work and Confluence pages |
| Theme: confidence | Shows sources, labels uncertainty and requires a person to confirm any follow-up |

## Further documentation

- [Release runbook](docs/runbook.md)
- [Repository audit](docs/coverage.md)
- [Open gap tasks](docs/gap-prompts.md)

## Third-party assets

The bundled Inter and Newsreader fonts are distributed under the SIL Open Font License. License texts are in `static/second-spark/public/licenses/`.
