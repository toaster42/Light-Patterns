# SPEC-002 · Pattern engine

[Gate 1](gate1-approved.json) · [Specification](../../specs/SPEC-002-pattern-engine.md) · [Verification](verification-passed.json)

## 1. Summary of Changes

The companion recognizes three providers and restyles ten reviewed page variants on demand. Contributors can simulate balanced or unequal fills, preview two presets and exchange local drafts.

[Desktop playground](1280.png) · [Mobile playground](360.png) · [Live evidence](../../../extension/evidence/)

## 2. Acceptance Criteria Traceability

- AC-1 — Strict schemas and fixed selectors. Cookiebot and CookieYes use multiple sites without per-site code. Contract tests reject duplicate IDs, overlapping scopes and arbitrary fields.
- AC-2 — Both locale orders, unsupported controls, lookalike hosts, duplicate buttons and balanced backgrounds tested against the shared matcher and browser fixtures.
- AC-3 — On an unreviewed OneTrust example, the toolbar explains recognition, shows reporting and leaves zero markers and adopted sheets.
- AC-4 — Every fixture exercises keyboard activation, focus, computed style equality and overflow at 200% CSS zoom. Both presets pair white with #075952.
- AC-5 — Repeated activation, two tabs, two undo cycles, replacement cleanup and input retention across fixtures. Real toolbar tests also cover reload, history changes, links and reporting.
- AC-6 — Production playground tested at 360 and 1280 CSS pixels with all providers, shared decision and preset code, reset and balanced simulation. Separate visual review passed.
- AC-7 — Playwright export and reimport after reload. Oversized, malformed and review-bearing files leave the previous draft intact.
- AC-8 — Ten distinct public domains in a US desktop profile. One OneTrust, six Cookiebot and three CookieYes examples. All ten passed the live toolbar and undo checks without submitting consent.
- AC-9 — Offline per-rule tests, evidence and fixture rejection, retirement and CI path checks. Live checks are separate from PR CI.
- AC-10 — Manifest permissions unchanged. Fixture network interception, static bundle checks, unreviewed host and local draft tests passed.
- AC-11 — Clean temporary npm installation and extension build, README and rule guide reviewed, coverage shared from the release catalog.

## 3. Automated Verification Receipts

See the [command results](verification-passed.json). A full live run passed. A repeat had one screenshot timeout on EUC Syd, which passed separately with a longer capture timeout. The live verification uses fresh Chromium pages with original controls. It checks the toolbar, appearance and undo. Only synthetic controls receive deliberate consent clicks.

## 4. Adversarial Review & Remediation Summary

**Patch Risk & Blast Radius** — Medium. The engine inspects top-level HTTPS pages on invocation. Provider recognition is broader than the ten exact scopes allowed to change. There are no new permissions. The playground uses the same catalog and ships no site scripts.

CookieYes duplicates controls in a separate preferences dialog. The matcher now requires one banner and unique buttons inside it. Corrected clipped CookieYes button groups, added a bounds check and verified new screenshots. Fixed lost Unicode in the PWA and popup. Hackney Giving's existing Customise dropdown arrow touches its label in both views. Only the two consent buttons are styled.

Regional variations, changed labels, and consent history can prevent a match. Provider identity alone cannot establish an imbalance. Local verification used Windows Chromium. GitHub-hosted checks await delivery.

## 5. Efficiency & Cost Telemetry

Sequential implementation, separate visual review. Billing data was unavailable.

## 6. Linear Walkthrough & Key Trade-Offs

1. Shared schema and model define bounded provider locators, language selection, taxonomy and presets.
2. Extension build filters retired entries, checks evidence against the review digest and bundles the popup and content separately.
3. The popup invokes the isolated matcher on click. A successful match adds temporary styles. Undo and invalidation clean them up.
4. The PWA renders synthetic controls and validates strict JSON in the browser. Drafts confer no permission to act on live pages.
5. CI runs offline fixtures and the PWA build. Live evidence checks remain a separate explicit operation.

**Rejected Alternatives** — Automatic provider-wide changes could misclassify variants. Loading arbitrary contributor HTML could execute third-party content. Both were excluded.

## 7. Spec Delta & Public Docs Reconciliation

[README](../../../README.md) and [rule guide](../../../docs/pattern-rules.md) updated. Coverage uses ten total sites including a fresh Cloudflare review. The two previously unreviewed CookieYes candidates that timed out are excluded. No store release or deployment. Existing local edits to the manifest, service worker, Next configuration, TypeScript configuration and ignore rules are outside this delivery.

## 8. Kaizen Lessons Captured

[Recorded lesson](../../lessons/raw/20261224-220703-2578d4-testing-chromium.json) — review group bounds and third-party control placement alongside computed button styles. No changes to factory policies proposed.

## 9. Rollback Plan

Undo or reload the page. Retire an individual rule and rebuild both clients. For a broader problem restore the previous companion and remove the playground link. Catalog guide URLs are unchanged.

## 10. Gate 2 Approval Checklist

- [x] Verification and independent visual review
- [x] Maintainer approval to push the feature branch and open a PR

## Workspace snapshot before packaging

~~~text
 M .github/workflows/validate-catalog.yml
 M .gitignore
 M README.md
 M extension/build/contracts.ts
 M extension/build/index.ts
 M extension/content/apply.ts
 M extension/popup/index.ts
 M extension/rules/live.json
 M extension/shared/types.ts
 M extension/tests/contracts.test.ts
 M extension/tests/extension.test.ts
 M extension/tests/live.ts
 M factory/knowledge/ROADMAP.md
 M package.json
 M src/app/page.tsx
 M tsconfig.json
?? docs/
?? extension/build/review.ts
?? extension/evidence/bpi-dk/
?? extension/evidence/cloudflare-home-en/
?? extension/evidence/eucsyd-dk/
?? extension/evidence/firstfarms-dk/
?? extension/evidence/hackneygiving-org-uk/
?? extension/evidence/hcvs-org-uk/
?? extension/evidence/laois-ie/
?? extension/evidence/punktum-dk/
?? extension/evidence/uim-dk/
?? extension/evidence/web2media-dk/
?? extension/tests/engine.test.ts
?? extension/tests/fixtures/
?? factory/lessons/raw/20261224-220703-2578d4-testing-chromium.json
?? factory/runs/.active_run
?? factory/runs/RUN-20261224-002/
?? factory/specs/SPEC-002-pattern-engine.md
?? shared/
?? src/app/manifest/
?? src/app/next.config.ts
?? src/app/playground/
?? src/app/sw.ts
?? tests/
 .github/workflows/validate-catalog.yml |  13 ++
 .gitignore                             |   3 +
 README.md                              |  10 +-
 extension/build/contracts.ts           |  58 ++++----
 extension/build/index.ts               |  46 ++++---
 extension/content/apply.ts             | 236 ++++++++++++++++++++++++---------
 extension/popup/index.ts               |  84 +++++++++---
 extension/rules/live.json              | 214 ++++++++++++++++++++++++++++--
 extension/shared/types.ts              |   4 -
 extension/tests/contracts.test.ts      |   4 +-
 extension/tests/extension.test.ts      |   4 +-
 extension/tests/live.ts                | 110 +++++++++++----
 factory/knowledge/ROADMAP.md           |  14 +-
 package.json                           |   4 +-
 src/app/page.tsx                       |   3 +-
 tsconfig.json                          |   5 +-
 16 files changed, 612 insertions(+), 200 deletions(-)
~~~
