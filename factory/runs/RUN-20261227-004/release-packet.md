# Gate 2 review for SPEC-011

Approved for branch delivery and pull request creation.

Approval mode standard
Delivery scope {"steps": []}
Repository .

Run RUN-20261227-004 from fcf9382edcc86da0696305cd0ceaf27d32b70a54518a9da779d7ab83003c5e4c
Approved spec factory/specs/SPEC-011-local-playlist-preparation.md
Worktree digest 91d94b135b4f6b6d1949401cc5eca2c17cdc174eba9601b925dd4004ecf8ddb6

## 1. Summary of Changes

Step 2 of the Spotify migration now prepares a track list on the reader's device. A fictional sample works without an account. A reader can choose an extracted file, inspect counts, page through entries, and explicitly save a versioned JSON file. The app never imports tracks, contacts a music service or marks the checklist complete.

## 2. Acceptance Criteria Traceability

See the [approved spec](../../specs/SPEC-011-local-playlist-preparation.md) and [verification receipt](verification-passed.json).

| Criterion | Evidence |
| --- | --- |
| AC-1 | Pre-selection privacy notice, direct file choice and optional sample. Saving the sample leaves all four steps and the cancellation gate untouched. |
| AC-2 | Independent JSON fixture covers duplicate tracks, same-named lists, blank names, empty lists and title-only entries. |
| AC-3 | Chromium and WebKit produced a single download containing 98 tracks, one missing artist flag and two distinct skip records. A separate one-track download had an empty skip list. |
| AC-4 | Tested ZIP, malformed input, bad UTF-8, unsupported entries and the exact and over-limit byte and item counts. A 50,000-item preview rendered a bounded page. |
| AC-5 | Held workers open, replaced and cleared input, simulated a failure and retried. Checked picker cancellation, URL revocation, reload and history navigation. |
| AC-6 | Synced the homepage, disconnected, opened the migration cold and downloaded both files. Checked requests, inert markup, logs, storage and report fields with synthetic markers. |
| AC-7 | Keyboard, status updates and 11 captures across desktop, 320 px and Chrome 200% zoom. |
| AC-8 | Checked public copy, catalog validation, safety gate and regression suites. The local-only CI patch is absent from the scoped diff. |

## 3. Automated Verification Receipts

All 41 tests passed across converter (5), PWA (10), playground (10), contributions (4), extension (10) and distribution (2). Build, type checks, lint, catalog validation and whitespace checks passed. Clean install and unrelated regression suites ran in a temporary copy. The feature suites used local production output. See the [test audit](traces/test-diff-audit.json) for new coverage and the receipt for red-state evidence.

## 4. Adversarial Review & Remediation Summary

The prior build lacked the preparation region. The first implementation passed the lifecycle test but failed both offline tests because a cached script response lost the worker bootstrap fragment. Returning a fresh response for cached worker scripts preserved the requested URL and restored both engines.

Review found a download URL could outlive navigation while a timer was suspended. A regression test reproduced this. Clear, replacement and page exit now revoke pending URLs immediately. Added a late-reply check and replaced cropped zoom captures. Independent reviewers approved the fixes and all 11 captures.

### Patch Risk & Blast Radius

- **Patch Risk** - medium.
- **Blast Radius** - the migration runner, local data handling, guide content and cached worker responses.
- **Risk Rationale** - playlist details are sensitive. The converter accepts only selected fields and runs on synthetic test files. No backend or persistent user-data store was added. The service worker change affects worker requests from current and retained asset caches. Other resource responses remain unchanged.
- **Caveats / Residual Risk** - no actual Spotify export or destination account was used. Live guides and the migration remain untested. Downloaded files remain on the reader's device. Accessibility checks did not include listening to a screen reader.

## 5. Efficiency & Cost Telemetry

Four implementation tasks in three waves plus independent code and visual reviews. Billing metrics unavailable.

## 6. Linear Walkthrough & Key Trade-Offs

1. `MigrationRunner.tsx` recognizes the supported step and script pair. Other transform references remain descriptive.
2. `PlaylistPreparation.tsx` starts a worker with the file or serialized `playlistSample.ts` data. It ignores responses from superseded workers.
3. `sw.ts` serves bundled worker assets offline. `playlist.worker.ts` calls `spotify-to-yt-music.js` to validate bytes and structure, preserve one-based positions and build a download.
4. The component and `playlist.module.css` display summary counts, paged entries and skip reasons. Save creates a temporary URL. Clear and navigation discard session state.
5. Converter and browser tests check the file contract, limits, privacy and offline behavior.

**Rejected Alternatives** - opening a whole archive exposes unnecessary personal files. Silently dropping unsupported items hides gaps. A separate skip file could get lost, so the same JSON contains both tracks and omissions.

## 7. Spec Delta & Public Docs Reconciliation

The integration required a targeted change to `src/app/sw.ts` beyond the planned paths. Browser scenarios live in the new suite without editing the existing catalog test. README, offline instructions, migration and both guides describe preparation and manual handoff. The previously drafted roadmap update is included. Exclude local SPEC-008 changes and old run files during staging.

## 8. Kaizen Lessons Captured

Cold offline worker startup must be tested from a page that has not yet been visited. No promotion proposed.

## 9. Rollback Plan

Withdraw the controls and worker, revert the cache change if needed, and mark preparation unavailable in the guides. Rebuild and verify offline refresh and the cancellation gate. No stored application data needs migration.

## 10. Gate 2 Approval Checklist

- [x] Verify the eight criteria, guidance and independent checks.
- [x] Obtain approval to commit and push SPEC-011 and open a pull request against main.
- [x] Confirm staging excludes local-only work. Leave merge and deployment for separate authorization.

## Changes

Only SPEC-011 and the reviewed roadmap update are included. The CI workflow and unrelated documentation hunks remain local.
