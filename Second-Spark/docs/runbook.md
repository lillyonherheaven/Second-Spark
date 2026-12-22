# Second Spark release runbook

Use an isolated site and synthetic records. The commands below are for the release operator. No development deployment, production sharing or live installation is recorded yet. Keep a copy of the release revision, app ID, CLI version, environments and redacted results with the release record. Keep credentials and the installation link out of Git.

## 1. Register the app

Use a supported Node version and a signed-in Forge CLI. For a **new** app, run the following from a scratch directory outside this checkout. Choose a unique name and follow the CLI prompts.

```sh
npm install --global @forge/cli@latest
forge create
```

Copy the entire generated `app.id` value, including the ARI prefix, into the marked field in this repository's `manifest.yml`. Keep this project's modules, storage, resource and scopes. For an existing registration, reuse its ID. Do not create a new app for later releases.

Return to the repository root and prepare both packages.

```sh
npm ci
(cd static/second-spark && npm ci)
npm run verify
npx vitest run tests/smoke
```

The smoke tests mock Atlassian services. They cannot confirm installation, workflow behavior, permissions or latency on the target site.

## 2. Validate and deploy development

```sh
bash scripts/predeploy-check.sh
forge lint
forge deploy -e development
```

The script ends with lint. Inspect any origin and dynamic-code matches. Continue only after a successful check. If authentication fails, have the release operator sign in using their approved CLI setup. Never put a token in a script or the manifest.

Runtime order is `nodejs26.x` → `nodejs24.x` → `nodejs22.x`. The existing checkout already moved to 24 after the earlier local rejection of 26. Only move to the next runtime if lint or deployment explicitly rejects the runtime. Repeat both commands after changing it. Fix authentication, invalid IDs, missing assets and manifest errors separately.

Record the runtime accepted by both commands in the README line `Verified runtime: <value>`. Save the development deployment result and date. Check Jira blank layout, all three entities, all five indexes, and the Confluence global page. Verify that queries work after provisioning. Keep the optional lock off until a duplicate conditional write has been tested safely in development.

## 3. Install on development

Replace `SITE` with the site hostname. Install the required product first and connect the optional product on the same site.

```sh
forge install --site SITE --product jira --environment development
forge install --site SITE --product confluence --environment development
```

If the second command reports an existing shared installation, inspect the app's connections as site admin. Confirm that Confluence is connected to the same installation. Check the Jira project page and the Confluence global page directly. See [Forge compatibility](https://developer.atlassian.com/platform/forge/app-compatibility/) and [install options](https://developer.atlassian.com/platform/forge/cli-reference/install/).

The five frozen scopes are `storage:app`, `read:jira-work`, `write:jira-work`, `read:page:confluence` and `read:space:confluence`. Do not expand them to work around a user permission problem. Treat a scope change after installation as a release change requiring `forge install --upgrade` and renewed admin consent. Check every affected environment before retesting.

## 4. Seed and check development

### E.2 · Prepare the project

Use a quiet project with issue links enabled. The seeding account needs project or Jira administration plus Create Issues, Transition Issues and Link Issues. Ensure the acting account can be assigned to the main idea. Make a component named `field-app` the first or only component for the reference scores. Ensure a non-subtask issue type is valid in the source and target projects. Use the source project for both in the first test.

Open **Second Spark → Settings**. Set the follow-up project, issue type and a symmetric link type such as Relates. Enable marked ideas, leave owner assignment off and choose **None (Jira-only mode)**. Test connections, then save. For an optional space, confirm that the test account can view its pages.

### In-app seed

1. Open **Load demo data** on the empty Archive or in Settings. Verify the displayed project. Type its key exactly. The next action writes seven real Jira issues.
2. Start setup. Record elapsed time for create, park, unblock, current and analysis separately. The panel runs the first four as separate resolver calls, then calls Run analysis once.
3. If a step stops, record its code and the keys already returned. Fix the workflow or permission, wait for any Retry-After delay and choose Resume. Check that earlier role labels are reused. For an uncertain create, search Jira for that role before making any manual change.
4. Copy the Confluence snippet for the second pass. Choose **View archive**. If Jira search has not indexed the new issues yet, allow indexing and the 60-second project cooldown before running analysis again.

### Manual seed alternative

Follow the same four stages in order. The keys below are examples for an empty project. Substitute the actual keys. Add `second-spark-demo` and `second-spark-demo-<role>` to **each** issue in addition to the labels in the table. The first component goes on the idea, both main blockers and the related issue only.

| Stage | Key and role | Summary | Extra labels |
| --- | --- | --- | --- |
| create | DEMO-1 · idea | Offline diagnostics for field technicians | second-spark-dormant, offline, diagnostics |
| create | DEMO-2 · blocker-a | Local data store for mobile app | offline |
| create | DEMO-3 · blocker-b | Diagnostic content export format | diagnostics |
| create | DEMO-4 · control | Offline mode for admin dashboard | second-spark-dormant, offline |
| create | DEMO-5 · control-blocker | Admin dashboard authorization policy | none |
| current | DEMO-6 · related | Offline diagnostic packet for mobile field teams | offline, diagnostics, mobile |
| current | DEMO-7 · unrelated | Dashboard filter performance | none |

1. **Create** the first five issues. Assign the main idea to yourself. Give it three headings. Under **Problem**, explain that technicians cannot troubleshoot without a network connection. Under **Proposed solution**, describe saving diagnostics locally and exporting them when connectivity returns. Under **Blocked by**, list the two blocker keys. Use Blocks links so DEMO-1 displays “is blocked by” DEMO-2 and DEMO-3. DEMO-4 must be blocked by DEMO-5. Verify the direction in Jira.
2. **Park** DEMO-1 and DEMO-4 using a Done-category transition. Choose Won't Do only if the transition exposes resolution. Record the actual parking timestamps.
3. **Unblock** after waiting at least 1.5 seconds. Transition DEMO-2 and DEMO-3 to Done, selecting resolution Done when offered. Leave DEMO-5 open. Verify both resolution times are later than parking. If there is no transition to Done, stop and use a suitable workflow.
4. **Current** work comes last. Create DEMO-6 and DEMO-7. Describe DEMO-6 as an offline diagnostic packet that lets field technicians continue troubleshooting without a network. Move it to In Progress if possible. Select **Run analysis**.

### E.5 · Live acceptance checklist

- [ ] Record the original idea's field values, history and comment count after seeding and before confirmation. The main idea appears under **Worth reopening**. The control never passes the resolution gate. The unrelated issue is absent from suggestions.
- [ ] Open the main idea. Check the two open-to-Done rows, provenance words, actual dates, and author names only where returned. Check the source links in both hosts. With restricted history confirm the banner and failed G2. Missing source access must produce a visible warning.
- [ ] Open the score by keyboard. Sum the five rows, compare with the displayed total and rounded number, inspect G1–G5, press Escape and check focus returns. For fresh isolated data with the component, expect B 40, O 13, M 14.25, X 0, R 15. The total 82.25 rounds to 82.
- [ ] Select a Confluence space and save. Publish a page **after parking** containing the two resolved blocker keys and the related work key. The copied snippet uses the actual keys. Wait for indexing and cooldown, then rerun. One qualifying page gives X 7.50 and 89.75 rounds to 90. Without a common component the corresponding reference scores are 73 and 81. Investigate differences in actual dates, workflow, labels and other work before changing code.
- [ ] Check reduced motion, narrow width, focus, Network and Console in the real iframe. Expect local fonts and SVGs, working controls without animation, and no blocked scripts, external font requests or unexpected destinations.
- [ ] Snooze and Undo, dismiss and Restore, then draft. Confirm the exact summary, project, issue type, owner choice and source links. Cancel once and verify that no issue was created. Reopen and double-click **Create follow-up in PROJECT**. Confirm a single Jira key and **ALREADY REVIVED**. Search the target by `project = "TARGET" AND labels = "spark-proposal-<proposalId>"`. Expect one issue.
- [ ] Reload and reopen the detail. The existing key must be unchanged. Verify the symmetric link on both issues. If Retry link is offered, retry and verify that same key, one issue and one link remain. The UI hides Create after success. The smoke test also replays the confirmed resolver request to check idempotency.
- [ ] Test missing Link Issues permission **before confirmation** on a separate eligible draft. Expect FORBIDDEN and no create. Restore permission. To exercise **issue created, link failed**, arrange a controlled failure of the link POST after the permission check and successful create, for example a permission revocation in that interval. Verify the key survives. Restore Link Issues, use **Retry link** and verify one link without a second create. If this timing cannot be reproduced, mark the live case pending. A preflight denial does not prove recovery.
- [ ] Compare DEMO-1 to the baseline. No new comment and no field edit by Second Spark. The intended relationship may appear in Jira's link display and history.
- [ ] If creation is uncertain, keep the proposal label intact. Check Jira by label. A retry reconciles a unique match and otherwise stays uncertain. Do not manually create a second issue.

### Live timing record

| Measurement | Result |
| --- | --- |
| Site, revision and workflow | Pending |
| Create / park / unblock / current | Unmeasured |
| Analysis and total elapsed time | Unmeasured |
| Slowest resolver, timeout, retries and indexing delay | Pending |

Use wall-clock time from typed confirmation through the analysis result. Record retries separately. Test cleanup only after collecting evidence. Inspect `project = "DEMO" AND labels = "second-spark-demo"` with the real project key. **Remove demo data** requires typed confirmation and Delete Issues. It refuses more than 20 matches. Review the separate follow-up and Confluence page manually.

## 5. Production and sharing

Review the [verification notes](../README.md#verification-notes), including stored display names, access, retention and the unresolved personal-data reporting and erasure workflow. Resolve applicable obligations before exposing personal data. Preserve the five scopes. Run the predeploy check on the release revision and resolve outstanding release blockers.

```sh
forge deploy -e production
```

In **Developer Console → Second Spark → Distribution**, edit distribution, select **Sharing** rather than the organization-only option, select **Jira** and **Confluence**, save and copy the installation link. Keep app licensing off. Check that the link opens the correct production app. Use a site running both products for the distribution test. See [Atlassian’s distribution guide](https://developer.atlassian.com/platform/forge/distribute-your-apps/).

## 6. Clean install with a separate administrator

This is a required test. Use a fresh browser profile and a **different site-admin account** on a Jira + Confluence site with no existing Second Spark installation. Do not reuse the developer's session.

1. Open the copied sharing link. Verify the name and requested permissions, grant consent, install in Jira and connect Confluence on the same site. Record any access restriction or unexpected consent.
2. Open the Jira page and the Confluence global page. If no project is supplied by Confluence, enter the source project key. Verify an empty Archive without imported development data.
3. Configure one project, a valid issue type, a symmetric link type and one space. Save and reopen to verify persistence. Seed isolated data, publish the snippet, then run analysis after the cooldown.
4. Check the score components, total, gate text, dates and source access. Draft, review, confirm once, open the created issue and check its description, labels, assignee and links. Repeat the reload and original-issue checks from E.5.
5. Switch the space to **None (Jira-only mode)**, save, wait for cooldown and rerun. Check X = 0, mode Jira-only and an 85-point ceiling. A created proposal retains its revived stamp. Inspect the idea in All dormant if it has left Worth reopening.
6. Record pass or fail, the revision, UTC timestamp, redacted issue keys and any failures. Do not mark clean installation complete based on mocked tests.

## 7. Submission timeline

All times are **22 December 2026, Cairo**.

| Time | Milestone |
| --- | --- |
| 16:00 | Freeze features. Only P0 fixes after this point. |
| 19:00 | Submit the tested sharing link and verification record. |
| 22:00 | Deadline. |

If a cut is necessary, preserve the blocker model, provenance labels, gates, confirmation, duplicate protection and clean-install test. Rovo is already excluded and the Lottie player was removed for size. Next in order are GSAP, Confluence evidence, the space picker, ThreadMap animation (already static), snapshots and dismissal reasons. Rebuild, recheck the budgets and repeat affected live checks after each change.
