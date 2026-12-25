# Gate 2 review for SPEC-003

Approved by the maintainer. See the [Gate 2 decision](gate2-approved.json).

Approval mode standard
Repository .

Run RUN-20261224-003 from b0435f241683f52062ddc802086055cb37a55be6a66d6b526a8caa108f7ea29e
Approved spec factory/specs/SPEC-003-offline-pwa.md
Worktree digest 84cbdf1447693e2047138b243ddcc5ca5b2896f6f1658708d13892b32c9c60c1

## 1. Summary of Changes

[Open the temporary QA catalog](https://light-patterns-qa-20261224.vercel.app). The homepage saves all public guides, migrations, search and the playground. Users can check freshness, retry, clear storage or install the app. External account actions require a connection.

## 2. Acceptance Criteria Traceability

- **AC-1** Chromium Page.getInstallabilityErrors returned none. Installed, selected standalone and launched in isolated Chromium via CDP, matched standalone media query, then uninstalled. Manifest and PNG dimensions verified locally and on HTTPS. Physical iOS install untested.
- **AC-2** Both browser engines returned correct routes and review metadata for three requested queries. No matches, clear/refocus, keyboard activation, unavailable index with working browse verified.
- **AC-3** Exactly four records and routes. Isolated replacement build generated a new starfruit record and removed the old guide from inventory and search.
- **AC-4** Chromium and WebKit fresh offline pages, all guides, migration and playground including draft export/import. Separate persistent Chromium restart with local server stopped found and opened library export.
- **AC-5** Interruption and quota simulations, same-page file eviction and successful repair, last sync vs review dates, internet notices passed.
- **AC-6** Failed refresh kept catalog available, staged replacement reached two homepages, active checklist and draft retained. Clear preserved unrelated cache and re-enable reclaimed controller.
- **AC-7** Only inventory and marker stored. Request/storage checks excluded draft, query and checklist. Offline fallback and online 404 passed.
- **AC-8** Eight search captures and four homepage captures at 360 and 1280 in both themes. Keyboard focus and accessible polite status regions verified. Actual spoken output and physical device installation not tested.
- **AC-9** User-approved isolated QA project https://light-patterns-qa-20261224.vercel.app, dpl_2APVKMnh3gVxLqtAy47fwQSUkN6n, snapshot PHmVmmXUb0pYTQX1RRkbM. Manifest, icons, worker root scope and no-store refresh headers, 58 assets, cold offline search, direct guide reload and draft edit passed. Release-mode companion contained four unique QA links, all HTTP 200, no localhost. Main project unchanged.
- **AC-10** Clean source copy with npm ci, build, lint, types, catalog, companion, playground and PWA suites. README and offline guide checked. Production deployment, stable-host companion rebuild and rollback smoke deferred until explicit approval.

## 3. Automated Verification Receipts

[QA receipt](verification-passed.json) and [test audit](traces/test-diff-audit.json). Clean-copy validation, lint, typecheck, production build, 8 extension tests, 2 playground tests and 6 PWA tests passed. Both reviewers approved the final snapshot.

## 4. Adversarial Review & Remediation Summary

Repeated builds left stale index fragments. The build now resets generated search files. Re-enabling sync in an open session now repairs surviving registrations. The evicted-file regression failed before removal of the timestamp guard and passed afterward. The Vercel adapter moved prerenders and left Pagefind empty. The corrected build indexed four pages, and a reviewer opened all four directly while offline.

### Patch Risk & Blast Radius

**Medium.** The root service worker controls all public navigation in this app. Updates can affect every returning reader. A complete snapshot must finish before activation. Browsers can still evict data. Installation behavior on physical devices and spoken screen-reader output remain unverified.

## 5. Efficiency & Cost Telemetry

The public snapshot contains 58 assets plus its completion marker. No billing estimate was available. Vercel declined native expiration for this account. A T3 task is scheduled to verify and remove the isolated QA project on December 31, 2026 at 23:57 UTC. Execution depends on T3 and Vercel access.

## 6. Linear Walkthrough & Key Trade-Offs

1. `scripts/pwa/pages.ts` collects only rendered catalog pages for Pagefind. `inventory.ts` derives routes and assets. `build.ts` binds the worker to the build ID and delivers postbuild assets to Vercel.
2. `src/app/sw.ts` checks same-origin responses and writes the completion marker last. `src/lib/offline/client.ts` handles sync, recovery and updates. Full snapshots cost more storage but cover unopened pages.
3. `src/app/page.tsx` connects installation, status and local search. `CatalogLink.tsx` loads complete documents offline. Updating catalog tabs preserves active draft and checklist tabs.
4. `tests/pwa/catalog.test.ts` exercises both engines. `tests/pwa/origin.ts` isolates interruption, quota and replacement builds.

**Rejected alternatives.** A visited-page cache cannot cover unopened guides. Automatic forced reloads could discard work. Broad runtime caching could retain private URLs.

## 7. Spec Delta & Public Docs Reconciliation

The user approved a separate public QA project because Vercel requires a first production-targeted deployment. The main project remains undeployed. Use the same reviewed source in the main project after approval. A small esbuild worker implements explicit caching and staging instead of the optional Serwist integration. The [README](../../../README.md) and [offline guide](../../../docs/offline-pwa.md) cover setup, installation, updates, QA and rollback.

## 8. Kaizen Lessons Captured

Check host-specific postbuild paths and test browser-managed storage loss before launch. No separate lesson file or promotion proposal was generated.

## 9. Rollback Plan

On first launch with no previous production version, pause distribution and fix forward. For later releases restore the prior known-good deployment and verify refresh on a previously controlled profile. Readers may clear and restore offline data. Rebuild the companion for the verified stable URL.

## 10. Gate 2 Approval Checklist

- [ ] Commit the reviewed changes on `feature/offline-pwa`, push the branch and open a pull request against `toaster42/Light-Patterns` main.
- [ ] After checks pass, deploy the reviewed source to `0g4/light-patterns`, verify HTTPS and offline behavior, then rebuild and check the unpacked companion against the production origin.
- [ ] Leave PR merge and extension store publication to separate decisions.

## Changes
~~~
 M .github/workflows/validate-catalog.yml
 M .gitignore
 M README.md
 M eslint.config.mjs
 M factory/knowledge/ROADMAP.md
 M next.config.ts
 M package.json
 M src/app/favicon.ico
 M src/app/globals.css
 M src/app/layout.tsx
 M src/app/migrations/[slug]/page.tsx
 M src/app/page.tsx
 M src/app/patterns/[service]/[task]/page.tsx
 M src/app/playground/page.tsx
 M src/components/runner/MigrationRunner.tsx
 M tsconfig.json
?? .vercelignore
?? docs/offline-pwa.md
?? factory/runs/.active_run
?? factory/runs/RUN-20261224-003/
?? factory/specs/SPEC-003-offline-pwa.md
?? public/icons/
?? scripts/pwa/
?? src/app/manifest.ts
?? src/app/offline/
?? src/app/sw.ts
?? src/components/CatalogLink.tsx
?? src/components/install/
?? src/components/offline/
?? src/components/search/
?? src/lib/offline/
?? src/lib/search/
?? tests/pwa/
?? vercel.json

 .github/workflows/validate-catalog.yml     |  29 +++--
 .gitignore                                 |   3 +
 README.md                                  |  18 ++-
 eslint.config.mjs                          |   1 +
 factory/knowledge/ROADMAP.md               |   8 +-
 next.config.ts                             |  17 ++-
 package.json                               |   4 +-
 src/app/favicon.ico                        | Bin 15086 -> 2244 bytes
 src/app/globals.css                        | 177 +++++++++++++++++++++++++++++
 src/app/layout.tsx                         |  12 +-
 src/app/migrations/[slug]/page.tsx         |   7 +-
 src/app/page.tsx                           | 110 +++++++++---------
 src/app/patterns/[service]/[task]/page.tsx |   7 +-
 src/app/playground/page.tsx                |   2 +-
 src/components/runner/MigrationRunner.tsx  |   8 +-
 tsconfig.json                              |   4 +-
 16 files changed, 319 insertions(+), 88 deletions(-)

~~~
