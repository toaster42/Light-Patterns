# Gate 2 review for SPEC-004

Approved by the maintainer. See the [Gate 2 decision](gate2-approved.json).

Approval mode standard
Repository .

Run RUN-20261225-001 from a86da63a74ea4b6b2e7a5ba9c626aa3e6c127a08b22e1187afc921e631d8dd51
Approved spec factory/specs/SPEC-004-community-contributions.md
Worktree digest 0f5caef2140e474a10fbcf8c3117b2ce723bda3431a855ffd6ba7b188d87a5ca

## 1. Summary of Changes

Readers can prepare reports from the catalog, playground and Chromium companion. Contributors can preview and copy a report offline, then open the appropriate public GitHub form. Draft inclusion requires a deliberate choice. Maintainers have separate evidence checklists and examples of how to communicate outcomes.

## 2. Acceptance Criteria Traceability

- **AC-1** Catalog, playground and Chromium popup open the local report flow. The synthetic private tab remained unchanged and sent no tab information.
- **AC-2** The popup sent only the fixed root request with no referrer. Preview rejected private subject details, made no external requests and kept text out of web storage. Discard cleared the fields.
- **AC-3** Validated opt-in draft round-trip, untrusted fields, 64 KiB limit, import failure preserving the prior draft, and draft-free plain-language reporting.
- **AC-4** Offline preview, clipboard success and denial, manual selection, edit, cancel and intercepted GitHub handoff passed. No real issue posted.
- **AC-5** Walked through synthetic new, needs information, duplicate, declined, under review and release examples in CONTRIBUTING.md. Parsed both forms and checked required plain text inputs and public warnings.
- **AC-6** Checked matching, stale and missing evidence digests. Catalog status stayed untested. Reviewed the partial cancellation example, separate migration checklist and fixture undo checks.
- **AC-7** Reviewed 17 captures with Chromium and WebKit at 360 and 1280, light and dark, plus the popup. Keyboard focus return and error role checked. Permissions unchanged. Spoken assistive output not tested.
- **AC-8** Validated internal links across README, CONTRIBUTING and both guides. Clean npm ci copy ran the build and all suites including the synthetic handoff. GitHub hosted rendering awaits default branch.

## 3. Automated Verification Receipts

[QA receipt](verification-passed.json) and [test audit](traces/test-diff-audit.json). All 22 tests passed in a clean source copy, including 4 formatter, 9 extension, 2 playground and 7 PWA tests. Build, lint, typecheck, catalog validation and diff checks passed.

## 4. Adversarial Review & Remediation Summary

Independent review and visual QA approved. The playground's dark theme initially obscured the privacy warning. Corrected the CSS and checked computed text colors. A second tab could refresh the catalog and erase an unfinished report. The new regression failed before the fix and passed after delaying reload until the dialog closes.

### Patch Risk & Blast Radius

**Medium.** The feature touches the catalog, offline update flow, extension popup and public issue intake. Manual copying keeps text out of URLs but free text can still contain sensitive details. GitHub renders issue templates from the default branch. Verify both there before deploying the PWA. No new permissions or hosted data service.

## 5. Efficiency & Cost Telemetry

The production inventory still contains 58 resources. Billing data was unavailable.

## 6. Linear Walkthrough & Key Trade-Offs

1. `shared/contributions/report.ts` validates the fields and optional draft, then fences the text for Markdown.
2. `ReportDialog.tsx` supports editing, manual copy fallback and separate fixed form links. `src/lib/offline/client.ts` protects open dialogs during updates.
3. `extension/build/index.ts` supplies the configured catalog origin. The popup opens its report fragment without passing tab details.
4. GitHub templates and [contributor instructions](../../../CONTRIBUTING.md) guide triage, review and release evidence.

**Rejected alternatives.** Prefilling issue URLs would expose report text to browser history. Automatic submission would require additional credentials and remove the final review step.

## 7. Spec Delta & Public Docs Reconciliation

Added the cross-tab protection to the offline client after reproducing data loss. The workflow otherwise follows Gate 1. README, contributor guide, rule guide and offline guide are in sync.

## 8. Kaizen Lessons Captured

Repeat interrupted-update tests when a new surface holds unsaved input. No separate lesson or promotion proposal was created.

## 9. Rollback Plan

Restore the prior PWA deployment and previous unpacked companion. Revert the template and reporting changes together. Keep existing public discussions and evidence intact.

## 10. Gate 2 Approval Checklist

- [ ] Commit and push `feature/community-contributions`, then open a PR against `toaster42/Light-Patterns` main and check CI.
- [ ] Leave merging to the maintainer. After merge verify both GitHub forms without posting, deploy the merged app to `0g4/light-patterns`, and rebuild the unpacked companion for the public URL. No store publication.

## Changes
~~~
 M .github/workflows/validate-catalog.yml
 M README.md
 M docs/offline-pwa.md
 M docs/pattern-rules.md
 M extension/build/index.ts
 M extension/popup/index.ts
 M extension/popup/popup.html
 M extension/tests/extension.test.ts
 M factory/knowledge/ROADMAP.md
 M package.json
 M src/app/page.tsx
 M src/app/playground/Playground.tsx
 M src/lib/offline/client.ts
 M tests/pwa/catalog.test.ts
?? .github/ISSUE_TEMPLATE/
?? .github/pull_request_template.md
?? CONTRIBUTING.md
?? factory/knowledge/GLOSSARY.md
?? factory/runs/.active_run
?? factory/runs/RUN-20261225-001/
?? factory/specs/SPEC-004-community-contributions.md
?? shared/contributions/
?? src/components/contributions/

 .github/workflows/validate-catalog.yml |  11 +++
 README.md                              |   6 +-
 docs/offline-pwa.md                    |   7 ++
 docs/pattern-rules.md                  |   6 ++
 extension/build/index.ts               |  12 +--
 extension/popup/index.ts               |   3 +
 extension/popup/popup.html             |   9 ++-
 extension/tests/extension.test.ts      |  32 ++++++++
 factory/knowledge/ROADMAP.md           |   2 +-
 package.json                           |   1 +
 src/app/page.tsx                       |   2 +
 src/app/playground/Playground.tsx      |   2 +
 src/lib/offline/client.ts              |   5 +-
 tests/pwa/catalog.test.ts              | 140 ++++++++++++++++++++++++++++++++-
 14 files changed, 225 insertions(+), 13 deletions(-)

~~~
