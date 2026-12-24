# Light Patterns browser companion • Gate 2

RUN-20261224-001 · [Approved specification](../../specs/SPEC-001-browser-companion.md) · [Approval](gate1-approved.json)

## 1. Summary of Changes

An unpacked desktop Chromium extension gives two existing cookie choices equal weight. It offers catalog guides independently and links to a blank report form.

## 2. Acceptance Criteria Traceability

- AC-1 — Two fixture tabs, manual toolbar invocation, reopening and reload verified in Chromium.
- AC-2 — Live Cloudflare English homepage in US. Compared screenshots and computed fills with no consent action.
- AC-3 — Equal computed styles, white text on dark teal, 200% CSS zoom, keyboard focus, names, handlers and tab order checked.
- AC-4 — Two undo cycles preserved input, page edits and original DOM. Live check waited for transitions.
- AC-5 — Missing, cloned, hidden, disabled, changed names, opacity, lookalike host, restricted tab and history navigation tested.
- AC-6 — Three Spotify links matched catalog metadata and served expected headings with HTTP 200 from the production PWA.
- AC-7 — Permissions and runtime requests checked on fixtures. Report URL is a blank GitHub issue. No page data included.
- AC-8 — Contract tests cover malformed selectors, review, duplicates, custom payloads, origin and missing services. Bundle inventory checked.
- AC-9 — Clean directory npm install from lockfile and extension tests. README reviewed for setup, six principles, coverage, undo and reporting.

## 3. Automated Verification Receipts

[Command and criterion results](verification-passed.json) · [Live evidence](../../../extension/evidence/cloudflare-home-en.md) · [Browser fixtures](../../../extension/tests/extension.test.ts)

## 4. Adversarial Review & Remediation Summary

**Patch Risk & Blast Radius** — Medium. The only live style change targets the reviewed Cloudflare homepage variant after invocation. The build projects public catalog metadata and adds npm dependencies. Baseline PWA work remains in the workspace and must be distinguished when staging. Generated Pagefind files are excluded from lint, and the missing TypeScript configuration comma was repaired.

Fixed a wrapped button, cloned markers, and a transition timing issue. The separate visual review found no blocking issues. Live regional changes can invalidate the rule. Browser test coverage is local Chromium on Windows. Linux CI remains unobserved. npm reported two moderate advisories during installation.

## 5. Efficiency & Cost Telemetry

Sequential orchestration with separate visual review. No billing telemetry available.

## 6. Linear Walkthrough & Key Trade-Offs

1. `extension/build/contracts.ts` validates rule data and projects the local catalog. `build/index.ts` checks selectors in Chromium and bundles static data.
2. `extension/manifest.json` limits access to activeTab and scripting. `popup/index.ts` presents guides and selects a rule by origin and path.
3. `extension/content/apply.ts` checks labels and visibility, adds a temporary stylesheet, then monitors invalidation until cleanup.
4. `extension/tests/` separates deterministic fixtures from the voluntary live check.

**Rejected Alternatives** — Automatic all-site access would expand permissions. Replacing buttons could break handlers. Keeping original controls requires testing against each site's CSS.

## 7. Spec Delta & Public Docs Reconciliation

[README](../../../README.md) covers principles, install, usage and limitations. One desktop Chromium rule as approved. The guide pages tested locally were absent from main. Delivery includes them, the migration checklist and react-markdown in a prerequisite commit. Service worker and manifest edits remain local. Additional integration edits cover the root TypeScript project boundary and generated lint output. The default guide server is localhost. Set a hosted HTTPS origin for production.

## 8. Kaizen Lessons Captured

[Triggering an actual extension action in Chromium](../../lessons/raw/20261224-210555-9e887b-testing-playwright.json). No promotion proposed.

## 9. Rollback Plan

Undo or reload to restore the page. Disable the unpacked extension to stop the pilot. Remove a stale rule and rebuild without changing catalog guides.

## 10. Gate 2 Approval Checklist

- [x] Local verification and visual review
- [x] Maintainer approval for delivery

## Workspace snapshot before packaging


~~~text
 M .github/workflows/validate-catalog.yml
 M .gitignore
 M README.md
 M eslint.config.mjs
 M package-lock.json
 M package.json
 M tsconfig.json
?? extension/
?? factory/
?? src/app/manifest/
?? src/app/migrations/
?? src/app/next.config.ts
?? src/app/patterns/
?? src/app/sw.ts
?? src/components/
 .github/workflows/validate-catalog.yml |   16 +-
 .gitignore                             |    3 +
 README.md                              |   39 +-
 eslint.config.mjs                      |    1 +
 package-lock.json                      | 1367 ++++++++++++++++++++++++++++++--
 package.json                           |    6 +
 tsconfig.json                          |    5 +-
 7 files changed, 1364 insertions(+), 73 deletions(-)
~~~
