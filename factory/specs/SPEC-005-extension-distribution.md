# SPEC-005: Extension distribution

- **Status**: `shipped`
- **Target Project**: `.`
- **Owner / Requester**: Light Patterns maintainer
- **Created**: 2026-12-25
- **Track**: feature

## 1. Problem Statement

The Chromium pilot is installed from a developer folder. Its build defaults to localhost, the manifest lacks branded icons and the popup combines consent tools with service guide shortcuts. A maintainer needs a tested Chrome Web Store ZIP, truthful listing and privacy materials, and evidence about portability before deciding where else to distribute it.

## 2. Target Users & Context

Desktop Chrome users want to inspect reviewed cookie choices on demand and undo the visual change. The maintainer wants a repeatable package and an explicit handoff for manual submission. Pilot users still need existing service links.

## 3. Scope

### In Scope

1. Produce a dedicated Chrome Manifest V3 store edition and validate the exact contents of the ZIP.
2. Prepare English listing copy, branded icons, authentic screenshots, privacy disclosures, reviewer instructions and a submission checklist.
3. Exercise the extracted package in Chrome and Edge. Assess Firefox compatibility and document remaining work.

### Domain scenarios and design decisions

Follow the [glossary](../knowledge/GLOSSARY.md) and [foundational principles](../../README.md#foundational-principles). A reviewed exact match allows reversible styling. A recognized provider on another page permits explanation and voluntary reporting only. A service page without a reviewed match offers no guide shortcuts in the store edition. The pilot and PWA retain their current guide features. The ordinary pilot build must never be mistaken for the store ZIP.

### Public Docs & Project Page Impact

Update `README.md` and `docs/pattern-rules.md`. Add `docs/extension-distribution.md` and a publicly linkable `docs/extension-privacy.md`. Describe edition differences, limits, testing, manual submission and rollback. Use the public repository's default-branch privacy page after it is available. Confirm the URL works without sign-in before submission. No live install badge or PWA change in this milestone.

### Roadmap Alignment Check

- **Roadmap File**: `factory/knowledge/ROADMAP.md`
- **Matches Existing Roadmap Item?**: Yes, prepare extension distribution and evaluate other browser families.
- **Classification**: `roadmap_feature`
- **Roadmap Spec Number Adjustment**: None

### Non-Goals (Explicitly Out of Scope)

Store registration, fees, credentials, uploading or submitting to any store, public release, signing, automatic updates outside the store, Edge or Firefox store packages, mobile support, new live rules, analytics and extra permissions. Gate 2 authorizes the agreed handoff only. The maintainer submits manually.

## 4. Functional Requirements & User Stories

- A user clicks the toolbar action to inspect the current top-level page. Preserve the actual labels, behavior, keyboard access and one-click undo. Never decide consent.
- A reporter can open the fixed public report preparation page or the existing blank GitHub issue link. Pass no active tab details. Explain when the user is leaving the extension and when a report becomes public.
- A maintainer can reproduce a release from a clean checkout, inspect package contents, verify the checksum and follow the dashboard steps without guessing which files to upload.
- A reviewer can exercise the supported, unchanged and undo cases with synthetic fixtures and understand regional limitations.

## 5. Acceptance Criteria (Testable)

- **AC-1**: Build pilot and store editions in both orders. The pilot retains guide links and development origin behavior. Inspect the store popup, manifest and bundle on a service fixture. No service shortcuts, embedded guide catalog or migration promotion are present. PWA search and guide navigation still pass.
- **AC-2**: Run `npm run package:extension` twice from identical inputs on the same toolchain. Require identical ZIP SHA-256 hashes, an explicit version, root manifest, complete asset references and an exact file allowlist. Verify PNG dimensions for 16, 32, 48 and 128 px icons. Reject stale files, missing assets, nonproduction targets, invalid evidence and mismatched versions. Keep secrets, source maps, tests, listing files and checksums outside the ZIP.
- **AC-3**: Install the extracted ZIP in an isolated desktop Chrome profile. Record browser version and package hash. Test a reviewed match, undo, ambiguous controls, matching fills, an unreviewed variant and a restricted page. Assert zero consent events, unchanged labels and handlers, no styling outside authorized variants, correct keyboard focus and no clipped controls at 200% zoom. Run the full bundled provider fixture suite in Chromium.
- **AC-4**: Verify exactly `activeTab` and `scripting`, no host permissions, automatic injection, remote code, tracking or stored browsing history. Intercept requests to prove no transmission during inspection, restyling or undo. Explicit report actions open only the approved destinations without a referrer or page-derived data. Include a private query and fragment in the test page.
- **AC-5**: Inspect the English title, summary, description, category recommendation, narrow purpose, permission justifications, data handling answers, support and privacy links, reviewer steps, 128 px store icon and at least two 1280 × 800 screenshots. Show actual packaged behavior and undo with synthetic or redacted data. Verify dimensions, readable text and no fabricated coverage, endorsement or availability claims. Cross-check disclosures against AC-4 and distinguish the external PWA and GitHub.
- **AC-6**: Load the same extracted package into a clean Microsoft Edge desktop profile. Record version, OS, package hash and results for installation, toolbar activation, reviewed restyling, undo, unreviewed no-op and reporting. A Chromium-only run does not count. Report any blocked or failed step and withhold a compatibility claim.
- **AC-7**: Deliver a Firefox assessment mapping each manifest key, permission, API and testing dependency to documented support, required changes or an explicit unknown. Cover popup execution, tab access, script injection and results, undo state, packaging, signing and data declarations. Cite current Mozilla sources with access dates. Separate documentation findings from executed tests and recommend a next step.
- **AC-8**: From a clean checkout follow the README and distribution guide, run all local checks and inspect the extracted artifact. Demonstrate one negative packaging test and the versioned recovery procedure. Deliver the ZIP, checksum, listing folder and browser evidence with a clear manual handoff. Validate local privacy and support documents, flag default-branch URL checks pending merge and never submit, publish or claim approval.

## 6. Security, Privacy & Operational Requirements

Bundle executable code and reviewed rules locally. Preserve the existing review digest, fixture and evidence checks. Keep the store origin fixed to `https://light-patterns.vercel.app` and the reporting path to `/#report`. Disclose temporary access to the active URL, page controls and local styling state, retention, user-directed navigation and public submission boundaries. Never include real account data, tokens or raw browsing captures in test assets. Avoid absolute claims about third-party services. No developer account access is needed for this build.

## 7. Open Questions & Decisions

- [x] Chrome Web Store first. Run an Edge smoke test and prepare a Firefox assessment.
- [x] Focus the store edition on consent and reporting. Retain service shortcuts in the unpacked pilot and guides in the PWA.
- [x] Deliver submission-ready materials. The maintainer retains control of store submission.

## 8. Gate 1 Approval

- **Approved By**: `user`
- **Approved At**: `2026-12-26T01:50:06Z`
- **Run ID**: `RUN-20261225-002`

# Technical Spec: SPEC-005 — Extension distribution

- **Linked PRD**: [SPEC-005](SPEC-005-extension-distribution.md)
- **Target Project**: `.`
- **Stack Profile**: TypeScript, npm, Manifest V3, esbuild, Playwright, Next.js and GitHub Actions. Stack detection found npm install, build and lint. The repository also provides TypeScript, catalog and browser checks.

## 1. Architecture Overview

Keep `npm run build:extension` targeting `build/extension/`. Add an explicit store build with a separate clean staging directory under `build/store/`. Share the inspected rule engine, popup status and undo implementation. Exclude pilot-only guide rendering and data at build time. Keep versioned release output separate from developer builds and listing assets.

## 2. Interfaces, Data Models & Contracts

Use the extension manifest as the release version source. Generate an allowlisted ZIP, `light-patterns-chrome-<version>.zip`, and a sibling SHA-256 file. Sort entries, normalize timestamps and verify extracted bytes against staging. Fail closed on unintended targets or extra files. Keep the build independent of developer credentials. Include source revision, version, hash and observed browser results in the handoff. Update existing file-list tests per edition while retaining permission and evidence safeguards.

Check current official guidance at packaging time. Consult Chrome's [package guide](https://developer.chrome.com/docs/webstore/prepare), [listing assets](https://developer.chrome.com/docs/webstore/cws-dashboard-listing), [quality guidelines](https://developer.chrome.com/docs/webstore/program-policies/quality-guidelines), [privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy) and [local data disclosures](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), [Edge sideloading](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading) and [Mozilla compatibility guidance](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Chrome_incompatibilities).

## 3. File Ownership Partitioning (Disjoint Parallel Waves)

| Wave | Owner | Paths | Depends on |
|---|---|---|---|
| 1 | Edition isolation and icons | `extension/manifest.json`, `extension/icons/**`, `extension/build/**`, `extension/popup/**`, `extension/tests/contracts.test.ts` | Approved scope, glossary and existing tests |
| 2 | Packaging | `scripts/extension/**`, `package.json`, `package-lock.json`, `tests/distribution/**` | Edition contract |
| 2 | Privacy and listing copy | `extension/store/**`, `docs/extension-privacy.md` | Edition contract |
| 3 | Browser verification and captures | `extension/tests/browser.ts`, `extension/tests/distribution/**`, `docs/browser-compatibility.md`, `extension/listing-assets/**` | Packaged artifact and disclosure draft |
| 4 | Integration and release instructions | `.github/workflows/validate-catalog.yml`, `README.md`, `docs/pattern-rules.md`, `docs/extension-distribution.md` | All preceding work |

## 4. Verification & Test Strategy

- AC-1 through AC-4. Run `npm ci`, `npm run validate`, `npm run test:extension`, the new `npm run test:distribution` and `npm run package:extension`. Exercise stale output and invalid targets. Use the existing persistent Chromium profile helper and independently record actual Chrome results.
- AC-5 through AC-7. Inspect listing captures and disclosures against the extracted ZIP. Record Chrome and Edge versions and isolated profile steps. Use a manual smoke procedure when browser automation cannot exercise toolbar installation. Assess Firefox separately.
- AC-8. Run `npm run lint`, `npm run build`, `npx tsc --noEmit`, `npm run test:contributions`, `npm run test:playground` and `npm run test:pwa`. Include package validation in CI without publishing. Verify manual dashboard instructions, including checking the version against any prior upload.

## 5. Risks & Rollback Plan

Browser automation support varies and a store review can request changes. An archive can pass local checks while the listing still needs a working public privacy URL. Mark such prerequisites explicitly. If a candidate fails, quarantine that artifact and rebuild from a known-good revision. For a future published regression, document how the maintainer can halt distribution and prepare a corrected higher-version submission. Preserve the pilot and PWA throughout.
