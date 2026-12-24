# SPEC-001: Light Patterns browser companion

- **Status**: `shipped`
- **Target Project**: `.`
- **Owner / Requester**: Light Patterns maintainer
- **Created**: 2026-12-24
- **Track**: feature

## 1. Problem Statement

A site can steer a decision simply by making one option hard to see. People should be able to compare their choices on the page, understand what changed, and find a way to leave the service if they choose.

## 2. Target Users & Context

Desktop users who invoke Light Patterns on the current page, and contributors maintaining site-specific rules. The proposed pilot targets an unpacked Chromium Manifest V3 extension in this repository.

## 3. Scope

### In Scope

- **Illuminate** explains the imbalance in the toolbar popup and identifies the affected controls.
- **Rebalance** gives both existing controls equal prominence on activation. Undo restores the page in one click.
- **Escape** offers relevant catalog guides independently of any styling match.
- **Report** opens a blank project issue for the user to review and submit manually.

### Public Docs & Project Page Impact

- `README.md` contains the six [foundational principles](../../README.md#foundational-principles). Add unpacked installation, usage, permissions, coverage, limitations and reporting instructions with the implementation.
- Include the existing local pattern and migration pages with their checklist and Markdown dependency so all guide destinations are available on main. No CLI changes.

### Roadmap Alignment Check

- **Roadmap File**: `factory/knowledge/ROADMAP.md`
- **Matches Existing Roadmap Item?**: `Yes` — Now, SPEC-001 on the initial roadmap
- **Classification**: `roadmap_feature`
- **Roadmap Spec Number Adjustment**: `None`

### Non-Goals (Explicitly Out of Scope)

Automatic background operation, account actions, rewriting labels, live AI inference, remote rule updates, cross-origin frames, store publication and other browser families.

## 4. Functional Requirements & User Stories

1. As a visitor, I can invoke the extension and see which choices were rebalanced and why, or why nothing changed.
2. As a keyboard user, I can reach both original actions, undo styling and continue without losing my place.
3. As a subscriber, I can open a relevant guide and see how thoroughly it was tested before relying on it.
4. As a contributor, I can flag a missing or broken rule without automatically disclosing the page I visited.

## 5. Acceptance Criteria (Testable)

- **AC-1**: Load the built extension unpacked in desktop Chromium. Two identical tabs remain untouched until the toolbar click. Only the invoked tab changes. Reopening its popup shows Undo. Reload or navigation ends activation.
- **AC-2**: Demonstrate one reviewed public cookie banner with unequal Accept and Reject controls. Record host, path, language, region, date, reviewer and before/after evidence without identifiers. The popup explains the change. A synthetic reproduction alone cannot qualify the live rule.
- **AC-3**: On the matching fixture both controls have the same computed typography, color, background, border, padding and minimum size, readable text contrast of at least 4.5:1 and visible keyboard focus. At 200% zoom neither is clipped. Names, tab order, enabled state and original handlers remain intact. Activation fires zero consent actions. Each deliberate choice triggers its own fixture handler exactly once.
- **AC-4**: One click on Undo removes all extension styling and markers. Compare the original fixture styles and DOM after two apply/undo cycles. Preserve unrelated page edits and user input.
- **AC-5**: Missing, duplicated, hidden, disabled, relabeled or unsupported controls cause no change. Test lookalike domains and restricted tabs too. Show a clear status. If a matched pair becomes invalid or the page route changes, remove styling and require fresh activation.
- **AC-6**: On a mapped Spotify host, offer cancellation, export and migration links with the catalog's exact verification statuses even without a banner match. Verify each destination against the running PWA. Unknown hosts receive no service-specific suggestions.
- **AC-7**: Inspect the manifest and network log. Only activeTab and scripting permissions are present. No extension-initiated requests or persisted browsing data occur during match, undo or no-match. Report opens a blank GitHub issue only on request, with no source URL, page text or automatic submission.
- **AC-8**: Reject malformed rules, duplicate IDs, unreviewed live rules, invalid selectors, arbitrary style or script payloads and dangling catalog references in build tests. No fixture rules ship in the production bundle.
- **AC-9**: A clean checkout can follow the README to build, install, try, undo and report. Verify all six principles, supported sites, permission rationale, limitations and the roadmap link are present.

## 6. Security, Privacy & Operational Requirements

Use bundled rules and fixed presentation presets. Inspect only the top document on invocation. Never read cookies, account data or form values. Do not log page content or URLs. Explicit user navigation to a guide or issue is the only external handoff. Never send the current page as a parameter.

## 7. Open Questions & Decisions

- User selected on-click activation for the current tab with one-click undo.
- User selected a public cookie banner with unequal Accept and Reject buttons. Choose a reproducible public example during implementation and document the exact supported variant. If none qualifies, block release on AC-2.
- Approved scope includes Chromium desktop, unpacked pilot, one live rule and a build-configured PWA origin.

## 8. Gate 1 Approval

- **Approved By**: `user`
- **Approved At**: `2026-12-24T20:53:09Z`
- **Run ID**: `RUN-20261224-001`
# Technical Spec: SPEC-001 — Browser companion

- **Linked PRD**: `factory/specs/SPEC-001-browser-companion.md` (above)
- **Target Project**: `.`
- **Stack Profile**: npm, TypeScript, Next.js 16, React 19, Zod and ESLint. CI validates the catalog. No existing test or typecheck script detected.

## 1. Architecture Overview

```mermaid
flowchart LR
    Catalog[Markdown and YAML catalog] --> Build[Validate and bundle]
    Rules[Reviewed rules and service mappings] --> Build
    Build --> Popup[Toolbar popup]
    Popup --> Matcher[Current tab matcher]
    Matcher --> Styles[Reversible styling]
    Popup --> Guides[PWA guide links]
```

## 2. Interfaces, Data Models & Contracts

- Build a separate TypeScript extension under `extension/`. At build time use `src/lib/catalog.ts` to project titles, IDs, slugs and statuses into static data. Keep filesystem imports out of the browser. Map exact hostnames to service IDs separately from styling rules.
- Derive `/patterns/{service}/{task}` and `/migrations/{slug}` from validated catalog records. Require a configured HTTPS PWA origin for release and allow loopback for development.
- Strict Zod rule fields include ID, exact HTTPS host, path, locale, banner selector, two role-specific selectors and expected accessible names, explanation, preset enum, review date, reviewer and evidence reference. Permit only the equal-choice preset. Validate selector syntax in a browser before packaging.
- The popup asks the injected script for state before applying. Return idle, applied, unmatched or unavailable plus a reason. Keep state in the document's isolated script context. Scope preset styles to unique extension markers. Never replace controls. Watch for invalidation while active, then disconnect and clean up on undo or invalidation.

## 3. File Ownership Partitioning (Disjoint Parallel Waves)

| Wave | Task ID | Title | Owned Paths | Depends On |
|---|---|---|---|---|
| 1 | T-01 | Contracts, catalog projection and build | `extension/build/**`, `extension/shared/**`, `extension/tsconfig.json`, `package.json`, `package-lock.json`, `.gitignore` | — |
| 2 | T-02 | Live rule, matcher and undo | `extension/rules/**`, `extension/content/**`, `extension/evidence/**` | T-01 |
| 2 | T-03 | Toolbar, guides and reporting | `extension/manifest.json`, `extension/popup/**`, `extension/services.json` | T-01 |
| 3 | T-04 | Fixtures, integration checks and docs | `extension/tests/**`, `README.md`, `.github/workflows/validate-catalog.yml` | T-02, T-03 |

## 4. Verification & Test Strategy

- Add `npm run build:extension` and `npm run test:extension`. Run contract failures (AC-8) and Chromium fixture tests in a clean profile (AC-1, AC-3 through AC-7). Use synthetic consent handlers for action tests.
- Manually verify the public banner without submitting consent (AC-2), zoom and keyboard behavior (AC-3), and clean installation (AC-9). Record evidence with the rule.
- Run `npm run validate`, `npm run lint`, `npx tsc --noEmit` and `npm run build`. Compare against the pre-implementation baseline. Preserve existing PWA work.

## 5. Risks & Rollback Plan

Region-specific banners and site redesigns can invalidate a rule. Remove the affected rule and rebuild, leaving catalog guides available. Users can immediately undo or reload. Disable the unpacked extension to roll back the pilot independently of the PWA.
