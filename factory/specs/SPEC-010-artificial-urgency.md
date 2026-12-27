# SPEC-010: Artificial urgency

- **Status**: `shipped`
- **Target Project**: `.`
- **Owner / Requester**: Light Patterns maintainer
- **Created**: 2026-12-27
- **Track**: feature

## 1. Problem Statement

A countdown can make a shopper rush even when the same offer restarts on every visit. Readers need a way to test that claim and recognize when a deadline genuinely matters.

## 2. Target Users & Context

Readers exploring fictional shopping examples offline, including keyboard and small-screen users. Contributors may already have an unsaved cookie draft.

## 3. Scope

### In Scope

Add **Urgency** as the fifth activity on `/playground`. Compare two fictional offers side by side with shared controls. Stack the offers in the same reading order on narrow screens. Keep both visible within the activity. Label the simulation and show that time moves only on request.

### Domain scenarios and design decisions

Both offers start at 12:00 on the same fictional day, with the same 10% discount and ten minutes left. The fixed offer names its end time of 12:10. The misleading offer claims the same limited window but grants a fresh ten minutes on every simulated refresh, even after expiry. Show the shared time, time remaining on each offer and whether its discount is available. Explain why the difference matters.

**Advance time** moves both offers forward five minutes per press. **Simulate refresh** leaves the clock and fixed deadline alone. **Reset** restarts the entire example. A deadline is expired at the exact end time. Clamp remaining minutes to zero. Use elapsed time so passing midnight cannot revive a discount.

| Action in sequence | Clock | Misleading minutes left | Fixed minutes left |
| --- | --- | ---: | ---: |
| Start | 12:00 | 10 | 10 |
| Advance time | 12:05 | 5 | 5 |
| Simulate refresh | 12:05 | 10 | 5 |
| Advance time | 12:10 | 5 | 0 |
| Advance time | 12:15 | 0 | 0 |
| Simulate refresh | 12:15 | 10 | 0 |

Include two brief, clearly fictional comparisons alongside the clock exercise. Contrast an invented "Only 2 left" claim with a count supported by a dated inventory record. Contrast an invented "17 people are viewing this" message with a relevant dispatch estimate. Show the underlying example facts and explain what they support. A genuine low count can help a shopper. A viewer count alone establishes neither scarcity nor a deadline. Avoid claims about actual merchants or automatic detection.

### Public Docs & Project Page Impact

Update `README.md`, `docs/pattern-rules.md`, `docs/offline-pwa.md` and `src/app/playground/page.tsx`. Introduce the fifth activity, document the comparison and explain the difference between simulated refresh, reset and reloading the browser.

### Roadmap Alignment Check

- **Roadmap File**: `factory/knowledge/ROADMAP.md`
- **Matches Existing Roadmap Item?** Yes, evaluate artificial urgency.
- **Classification**: `roadmap_feature`
- **Roadmap Spec Number Adjustment**: None.

### Non-Goals (Explicitly Out of Scope)

No live site inspection, extension or CI changes, real timers, real inventory, purchases, merchant links, tracking, new storage or permissions. Keep local SPEC-008 work separate.

## 4. Functional Requirements & User Stories

1. As a shopper, I can test a deadline without waiting or refreshing the real page.
2. As a reader, I can distinguish invented pressure from supported information.
3. As a contributor, I can explore the examples offline without losing my cookie draft.

## 5. Acceptance Criteria (Testable)

- **AC-1**: Cookie choices opens by default. Reach Urgency by keyboard. Both simulated offers show the same starting terms, clearly labeled behaviors and one shared set of controls. No ordering or navigation action appears inside the simulation.
- **AC-2**: Reproduce every table row through rendered controls. Confirm availability exactly when remaining time is positive. Without a refresh both offers expire together after two advances. Waiting in real time changes neither.
- **AC-3**: Repeat refresh at the same time and verify ten minutes remain on the misleading offer with no accumulated extensions. Test exact expiry, refresh after expiry and crossing midnight. The fixed offer stays expired. Reset and leaving then returning both restore the initial state.
- **AC-4**: Inspect both supporting comparisons. Identify the source for the supported stock count and dispatch estimate, the two fabricated claims and why a genuine constraint may be useful. No viewer count implies inventory depletion.
- **AC-5**: Sync from the homepage, disconnect before first opening the playground, then exercise all controls in Chromium and WebKit. Verify no interaction requests, saved activity state or document reload. Return to the cookie draft unchanged. A real reload clears unsaved edits and starts on Cookie choices.
- **AC-6**: Verify native keyboard operation, visible focus retained on each action, named offers, clear expired text independent of color and a polite summary of both results after user actions. Inspect desktop, 320 px and 200% zoom for reading order, clipping and horizontal overflow.
- **AC-7**: Follow the README, pattern rules, offline guide and playground introduction against production output. Check all five activities and the worked timing example. Confirm regressions pass and the feature diff excludes extension, CI and local SPEC-008 changes.

## 6. Security, Privacy & Operational Requirements

Keep synthetic data and simulation state in local memory. Use the existing offline inventory. No automatic ticking, flashing warnings, external services or background work.

## 7. Open Questions & Decisions

- **Operator decision**: Show the offers side by side with Advance time and Simulate refresh. Only the misleading timer restarts on simulated refresh.
- **Proposed defaults for Gate 1**: Ten-minute window, five-minute advances and two supporting text comparisons. See the [glossary](../knowledge/GLOSSARY.md).
- No open questions.

## 8. Gate 1 Approval

- **Approved By**: `user`
- **Approved At**: `2026-12-27T20:52:45Z`
- **Run ID**: `RUN-20261227-003`

# Technical Spec: SPEC-010 - Artificial urgency

- **Linked PRD**: [SPEC-010](#spec-010-artificial-urgency)
- **Target Project**: `.`
- **Stack Profile**: TypeScript, Next.js App Router, React, CSS Modules and npm. Detection identified npm install, npm run build and npm run lint. Explicit test commands follow.

## 1. Architecture Overview

Follow the conditional activity mounting in [SPEC-009](SPEC-009-transparent-checkout.md). Keep the cookie editor mounted. A pure reducer owns the shared clock and restartable deadline. Render both panels from one snapshot and expose one atomic status. Keep both supporting comparisons in the same activity.

## 2. Interfaces, Data Models & Contracts

Use integer elapsed minutes and an absolute simulated end minute for the misleading offer. The fixed end minute is always 10. Advance adds 5 to elapsed time. Refresh sets only the misleading end to elapsed plus 10. Reset restores initial state. Derive availability and remaining time from the same comparison. Format day offsets when needed. No wall clock, browser reload, storage or catalog schema change.

Pass this spec, the glossary, SPEC-009 and applicable testing lessons to workers. Read the installed Next.js guide per AGENTS.md. Preserve unrelated roadmap and glossary hunks.

## 3. File Ownership Partitioning (Disjoint Parallel Waves)

| Wave | Task | Owned paths | Depends on |
| --- | --- | --- | --- |
| 1 | T-01 model and boundary tests | src/app/playground/urgencyModel.ts, tests/playground/urgency.test.ts | None |
| 2 | T-02 activity and layout | src/app/playground/Urgency.tsx, src/app/playground/Playground.tsx, src/app/playground/page.tsx, src/app/playground/studio.module.css | T-01 |
| 2 | T-03 keyboard and offline scenarios | tests/playground/studio.test.ts, tests/pwa/catalog.test.ts | T-01 |
| 3 | T-04 reader guidance | README.md, docs/pattern-rules.md, docs/offline-pwa.md | T-02, T-03 |

## 4. Verification & Test Strategy

- AC-1 through AC-4. Run `npm run test:playground` with independent expected values, including a refresh one step before expiry and after expiry. Inspect the evidence copy.
- AC-5 and AC-6. Run `npm run test:pwa` on production output and inspect focus, status updates, offline behavior and responsive layouts in the stated viewports.
- AC-7. Run `npm ci`, `npm run validate`, `npm run lint`, `npm run build` and `npx tsc --noEmit` before production browser checks. Run `npm run test:contributions`, `npm run test:extension` and `npm run test:distribution`. Walk the public instructions and inspect the scoped diff.

## 5. Risks & Rollback Plan

A misleading example could itself pressure readers. Label the simulation up front, keep time user-controlled and explain the evidence. Test the shared activity picker at small widths. To roll back, revert the activity and related guidance, rebuild and verify the four previous activities after the next offline sync. No stored data needs migration.
