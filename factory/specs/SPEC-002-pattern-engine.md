# SPEC-002: Pattern engine

- **Status**: `shipped`
- **Target Project**: `.`
- **Owner / Requester**: Light Patterns maintainer
- **Created**: 2026-12-24
- **Track**: feature

## 1. Problem Statement

The pilot handles one English OneTrust banner. Its rule requires ID selectors, direct button children and a single visual treatment. The popup chooses a host and path before checking language. Adding similar banners currently duplicates markup assumptions and risks skipping a valid localized rule.

## 2. Target Users & Context

People using the unpacked Chromium companion want to compare consent choices without surrendering control. Contributors need a safe way to draft and reproduce rules. Catalog readers should be able to inspect examples without installing the companion or visiting a third party.

## 3. Scope

### In Scope

- Reusable OneTrust, Cookiebot and CookieYes definitions, site-specific review records and deterministic matching.
- Shared terminology for unequal visual prominence and equal-weight choices. Two fixed presentations, filled and outlined, each applied symmetrically.
- A PWA playground with synthetic examples, before/after comparisons, validation and draft JSON import/export.
- At least ten distinct verified public sites in total, including Cloudflare if reverified. Every provider must be represented.
- Preserve the six [foundational principles](../../README.md#foundational-principles) and existing guide, reporting and undo flows.

### Public Docs & Project Page Impact

- Update `README.md` with coverage, permission boundaries, test commands and contribution steps. Add `docs/pattern-rules.md` with the taxonomy, example draft, review checklist, limitations and retirement procedure.
- Link `/playground` from `src/app/page.tsx`. Show provider, scope, evidence date and limitations for reviewed examples. Distinguish simulated previews from live evidence.
- Update the extension popup's explanations. Existing migration and service guide URLs stay stable.

### Roadmap Alignment Check

- **Roadmap File**: `factory/knowledge/ROADMAP.md`
- **Matches Existing Roadmap Item?**: `Yes` — expand reviewed site coverage with reproducible examples, promoted from Next to Now.
- **Classification**: `roadmap_feature`
- **Roadmap Spec Number Adjustment**: `None`

### Non-Goals (Explicitly Out of Scope)

Background browsing, automatic consent, rewritten labels, arbitrary user CSS or scripts, remote rule execution, cross-origin frames, closed shadow roots, accounts, direct publication from the playground, store submission and unrelated PWA installation work.

## 4. Functional Requirements & User Stories

1. As a visitor, I want a clear explanation of the detected provider and why the page changed or stayed unchanged.
2. As a contributor, I want to configure a site using a provider template and test a draft before sharing it.
3. As a reviewer, I want a reproducible example, a verified variant and one way to retire an outdated rule.
4. As a catalog reader, I want to compare the two presentations using a keyboard or touch screen.

## 5. Acceptance Criteria (Testable)

- **AC-1**: Build all three providers from a shared versioned schema. Add a second site for an existing provider using data and fixtures alone. Reject duplicate IDs, overlapping scopes, undefined references, unsafe selectors, arbitrary code, CSS and unknown presets.
- **AC-2**: Resolve all candidates by exact HTTPS origin, path and document language before selecting a unique match. Two locale variants of a page must work in either record order. Exercise lookalike hosts, unsupported locales, ambiguous groups, duplicate buttons, mismatched names, disabled, hidden and already balanced controls. None may be restyled.
- **AC-3**: On a recognized but unreviewed site, explain the provider match and offer a blank report. Assert zero DOM and stylesheet changes. Never call the layout deceptive based on provider identity alone. A missing or conflicting fingerprint leaves the page unchanged.
- **AC-4**: Both presets give the original pair equal computed typography, background, border, padding and minimum size. Verify text contrast of at least 4.5:1, visible focus, unchanged accessible names, keyboard order, no clipping at 200% zoom and no overlap with surrounding controls. Each fixture action fires once only when deliberately invoked.
- **AC-5**: Test two tabs and two apply/undo cycles per reviewed fixture. Reopening the popup maintains state. Undo, navigation, control replacement and match invalidation remove extension changes without losing unrelated edits, focus on the page during styling, or input values. Preserve the pilot's guide links, verification labels and blank report URL.
- **AC-6**: From the PWA homepage, reach the playground, select each provider, compare original and adjusted examples, change presets, inspect match reasons and reset. Verify keyboard use and no horizontal overflow at 360px and 1280px. Both clients must produce the same decisions and preset IDs from identical inputs.
- **AC-7**: Export a valid draft, import it in a fresh playground and reproduce its fields and preview. Invalid, oversized or executable data displays an actionable error without altering the last valid preview. Imported review claims cannot grant release eligibility. No draft data leaves the browser.
- **AC-8**: Inventory at least ten independently reviewed public sites on distinct registrable domains with at least one per provider. Each has an exact variant, date, reviewer, region, sanitized before/after evidence, reversible live verification and a synthetic regression fixture. Subdomains, simulations, balanced banners and duplicate translations do not add to the count. Submit no live consent choice.
- **AC-9**: Enumerate every shipped rule in offline CI. Demonstrate that a missing fixture, missing evidence or failed negative case fails validation. Retiring one rule removes its styling eligibility while unrelated fixtures and guides pass. Test live sites separately from PR checks.
- **AC-10**: Verify the manifest retains only activeTab and scripting. Before toolbar activation there is no page inspection. Matching and undo produce no external requests, browsing logs or persisted page data. No live page, external script or arbitrary HTML loads in the playground.
- **AC-11**: Follow the README and rule guide from a clean checkout to build, preview, test and retire a sample. Check that the public coverage list agrees with the release bundle and uses the same taxonomy labels as the popup.

## 6. Security, Privacy & Operational Requirements

Use packaged data and explicit toolbar activation. Inspect the current top-level document only. Keep review artifacts free of identifiers, cookies and page exports. Preserve all consent options and warnings. Fail closed on ambiguity and roll back any change that fails the visual checks. Never fetch a URL supplied in a draft.

## 7. Open Questions & Decisions

- Confirmed by the user — explain recognized providers on unreviewed sites and offer reporting. Only reviewed sites can be restyled.
- Approved defaults — count ten total sites across the three providers, use synthetic local previews, and require repository review before drafts can ship. A coverage shortfall keeps the release pending.

## 8. Gate 1 Approval

- **Approved By**: `user`
- **Approved At**: `2026-12-24T21:51:07Z`
- **Run ID**: `RUN-20261224-002`
# Technical Spec: SPEC-002 — Pattern engine

- **Linked PRD**: `factory/specs/SPEC-002-pattern-engine.md` (above)
- **Target Project**: `.`
- **Stack Profile**: npm, TypeScript, Next.js 16, React 19, Zod, esbuild, Manifest V3 and Playwright Chromium. Stack detection found npm build and lint. The repository also provides catalog validation and extension tests.

## 1. Architecture Overview

```mermaid
flowchart LR
    Definitions[Provider templates and taxonomy] --> Engine[Shared matcher and presets]
    Reviews[Site reviews and evidence] --> Build[Validated release data]
    Build --> Popup[Chromium popup]
    Popup --> Content[Isolated content script]
    Engine --> Content
    Engine --> Preview[PWA playground]
    Draft[Local draft and synthetic example] --> Preview
    Build --> Preview
```

Keep shared logic browser-safe. Bundle the content script as a self-contained file and invoke it only on request. Chrome serializes injected functions without imported closures. Keep file reads, review validation and catalog projection in build or server modules.

## 2. Interfaces, Data Models & Contracts

- **Provider** stores a stable ID, version, bounded banner and action locators, supported nesting and label rules. Use validated ID, class or data attribute tokens with explicit relationships. Reject arbitrary selector expressions. Match visible text and accessible names conservatively.
- **Site rule** references a provider version, exact host, path, locale, expected action names, taxonomy pair, preset and review ID. A provider revision invalidates prior approvals until reviewed. Migrate the pilot record without changing its public ID.
- **Review** binds a specific rule revision and provider revision to a reviewer, evidence date, region, approved or retired state, fixture and evidence paths. Resolve paths inside the designated directories. Keep review authority outside draft data.
- **Decision** returns a reason code, provider ID when known and one outcome from unknown, recognized, ambiguous, balanced, eligible or applied. Eligibility requires one approved scope, unique visible enabled controls, consistent labels and a documented imbalance that still exists. Check the original appearance before applying. Revalidation distinguishes extension styling from page changes.
- **Playground** uses the shared matcher on bundled synthetic markup isolated from the PWA. Accept at most 64 KiB of strict versioned JSON. Render text safely. Draft simulations are explicitly labeled and cannot update production data. Use the same taxonomy IDs and labels for unequal prominence and equal weight in both clients.

## 3. File Ownership Partitioning (Disjoint Parallel Waves)

| Wave | Task ID | Title | Owned Paths | Depends On |
|---|---|---|---|---|
| 1 | T-01 | Shared contracts, taxonomy, matcher and presets | `shared/pattern-engine/**`, `extension/shared/**`, `extension/build/**`, `package*.json`, `extension/tsconfig.json` | — |
| 2 | T-02 | Provider recognition, popup and undo | `extension/content/**`, `extension/popup/**`, `extension/manifest.json` | T-01 |
| 2 | T-03 | Playground and catalog entry | `src/app/playground/**`, `src/app/page.tsx`, `src/components/playground/**` | T-01 |
| 3 | T-04 | Site records, review evidence and fixtures | `extension/rules/**`, `extension/evidence/**`, `extension/tests/fixtures/**` | T-02 |
| 4 | T-05 | Regression coverage, CI and docs | `extension/tests/*.ts`, `tests/playground/**`, `.github/workflows/validate-catalog.yml`, `README.md`, `docs/pattern-rules.md` | T-02, T-03, T-04 |

## 4. Verification & Test Strategy

- Run `npm ci`, `npx playwright install chromium --no-shell`, `npm run validate`, `npm run lint`, `npm run build`, and `npx tsc --noEmit`. Read the installed Next.js routing and client component guides before implementation.
- Extend `npm run test:extension` for AC-1 through AC-5, AC-9 and AC-10. Use isolated Chromium profiles, synthetic domains, request interception and real toolbar actions. Assert all rule IDs are exercised.
- Add `npm run test:playground` for AC-6, AC-7 and AC-10. Test keyboard navigation, viewport screenshots, malformed drafts, network isolation and parity with extension decisions.
- Add a separate `npm run verify:live` for AC-8 and manual review. Confirm evidence and the public coverage list against the production bundle for AC-11. Update workflow filters for shared engine, PWA and regression files.

## 5. Risks & Rollback Plan

Regional and language variants can change independently. Record the observed scope, retire stale rules and rebuild. A retired site can still display the provider explanation. For a broader regression, restore the pilot bundle and remove the playground link until fixed. Keep catalog guides available throughout.
