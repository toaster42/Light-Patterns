# SPEC-009: Transparent checkout

- **Status**: `shipped`
- **Target Project**: `.`
- **Owner / Requester**: Light Patterns maintainer
- **Created**: 2026-12-27
- **Track**: feature

## 1. Problem Statement

A shopper sees a product advertised at one price. At checkout a warranty, shipping insurance and a donation are already selected. A recurring charge can be hard to distinguish from a one-time purchase. Readers need to see exactly how defaults affect today's total and future charges.

## 2. Target Users & Context

Readers exploring a fictional checkout on phones and desktops in the offline pattern playground. Existing contributors should be able to try it without losing a cookie draft.

## 3. Scope

### In Scope

Introduce a fourth activity on `/playground`. Use one fictional cart with two switchable versions, **Preselected extras** and **Explicit opt-in**. Both use identical products, prices and terms. Display the advertised base price, itemized extras, total due today, difference from the advertised price and future monthly charges. Recalculate whenever the reader toggles an extra.

Switching versions loads the destination's defaults, including when returning to a previously edited version. Reset restores the current version's defaults. All optional items start selected in Preselected extras and unchecked in Explicit opt-in. The base product stays in the cart throughout.

### Domain scenarios and design decisions

Proposed example in USD. A fictional pair of headphones costs $40.00. Optional one-time items are a $6.00 warranty, $2.50 shipping insurance and a $1.50 donation. A support membership costs $5.00 today and renews at $5.00 per month starting next month. No taxes or other charges enter this example.

| Selected extras | Due today | Above advertised price today | Monthly starting next month |
|---|---:|---:|---:|
| All four (preselected default) | $55.00 | $15.00 | $5.00 |
| None (opt-in default) | $40.00 | $0.00 | $0.00 |
| Membership only | $45.00 | $5.00 | $5.00 |
| All three one-time extras only | $50.00 | $10.00 | $0.00 |

Start with Preselected extras. Show the original default state separately from the current selections so it remains clear which items were selected in advance. Leaving Checkout clears the exercise. See the [glossary](../knowledge/GLOSSARY.md) for the billing distinction.

An optional item is preselected if it is included before the reader acts. Choosing the same item deliberately can produce the same price. The comparison should make the difference in consent visible. A monthly charge due today must count once in today's total and also appear in the future billing schedule.

### Public Docs & Project Page Impact

Update `README.md`, `docs/pattern-rules.md`, `docs/offline-pwa.md` and the playground introduction to reflect four activities, worked totals and offline reset behavior.

### Roadmap Alignment Check

- **Roadmap File**: `factory/knowledge/ROADMAP.md`
- **Matches Existing Roadmap Item?** Yes, preselected extras.
- **Classification**: `roadmap_feature`
- **Roadmap Spec Number Adjustment**: None. SPEC-008 remains locally accepted and excluded from delivery.

### Non-Goals (Explicitly Out of Scope)

No checkout integration, purchase, payment data, account access, live page changes, extension changes, CI changes or artificial urgency. Keep all SPEC-008 files and edits outside any future SPEC-009 delivery.

## 4. Functional Requirements & User Stories

1. As a shopper, I can see what was selected for me and how much those defaults add to the advertised price.
2. As a reader, I can select identical extras in both versions and verify that only the starting selections differ.
3. As a contributor, I can explore the cart offline and return to my existing cookie draft.

## 5. Acceptance Criteria (Testable)

- **AC-1**: Open the playground with Cookie choices still active. Reach Checkout by keyboard. Verify a visible simulation notice and no real order submission, payment inputs or external checkout links.
- **AC-2**: Verify every optional item starts checked in Preselected extras and unchecked in Explicit opt-in. Toggle one extra, switch versions twice and reset. Assert the destination defaults each time, unchanged product terms and no stale selections.
- **AC-3**: Match selections across versions and assert identical itemized totals. Remove all extras and verify today's total equals the base price, the additional cost is zero and no future charge remains. Test each extra independently and repeated toggles without rounding drift.
- **AC-4**: Verify all four worked totals in section 3. With only the membership selected, show $45.00 due today and $5.00 per month starting next month. Never add a future renewal to today's total. Removing membership from the fully selected cart leaves $50.00 today and no recurring charge. Display the billing terms before selection, including in Explicit opt-in.
- **AC-5**: After homepage sync, disconnect before first opening the playground. In Chromium and WebKit, try both versions, toggle and reset offline. Verify no interaction requests or stored selections. Reload to clear the exercise. Confirm the existing cookie draft survives switching activities within the page.
- **AC-6**: Use keyboard-only controls, visible focus and accessible names that include prices and billing frequency. Check announced total changes and legible itemization at 320 px, desktop width and 200% zoom. Verify no clipping or horizontal overflow.
- **AC-7**: Follow the README, pattern rules, offline instructions and playground introduction against the production build. Verify all four activities, arithmetic examples and reset instructions. Run existing regression suites and confirm the feature diff excludes CI, extensions and SPEC-008 work.

## 6. Security, Privacy & Operational Requirements

Keep synthetic prices and selections in local memory. Use integer cents and format currency only for display. Do not collect personal information, persist interactions or contact a merchant. Reuse the existing offline asset inventory.

## 7. Open Questions & Decisions

- **Operator decision** — One fictional cart with two switchable versions. Each starts from its own defaults and shows itemized totals.
- **Operator decision** — Charge $5 today and show $5 per month starting next month. Count the first payment exactly once.
- **Proposed defaults for Gate 1** — Fictional headphones, fixed USD prices as above and no payment or order action. No open scope questions.

## 8. Gate 1 Approval

- **Approved By**: `user`
- **Approved At**: `2026-12-27T20:11:52Z`
- **Run ID**: `RUN-20261227-002`

# Technical Spec: SPEC-009 — Transparent checkout

- **Linked PRD**: [SPEC-009](#spec-009-transparent-checkout)
- **Target Project**: `.`
- **Stack Profile**: TypeScript, Next.js App Router, React, CSS Modules and npm. Stack detection found `npm install`, `npm run build` and `npm run lint`. Use the explicit checks below.

## 1. Architecture Overview

Extend the existing cached playground route with a fourth activity. Preserve the mounted cookie editor and mount Checkout only while active. Keep the page a Server Component and the exercise inside the existing client boundary. Follow the installed Next.js server and client component guide and AGENTS.md.

## 2. Interfaces, Data Models & Contracts

Define immutable extras with stable IDs, labels, integer cent amounts and one-time or monthly billing. Store only the active version and selected IDs. Derive today's extras by summing each selected item once. Add that sum to the base price. Independently sum selected monthly items for the renewal line. Use labeled native checkboxes and a concise live status for totals. Do not move focus on recalculation. No draft schema, API, service worker policy or extension changes.

## 3. File Ownership Partitioning (Disjoint Parallel Waves)

| Wave | Task | Owned paths | Depends on |
|---|---|---|---|
| 1 | T-01 Prices, defaults and totals | `src/app/playground/checkoutModel.ts`, `tests/playground/checkout.test.ts` | — |
| 2 | T-02 Accessible checkout | `src/app/playground/page.tsx`, `src/app/playground/Playground.tsx`, `src/app/playground/Checkout.tsx`, `src/app/playground/studio.module.css` | T-01 |
| 2 | T-03 Browser and offline tests | `tests/playground/studio.test.ts`, `tests/pwa/catalog.test.ts` | T-01 |
| 3 | T-04 Public guidance | `README.md`, `docs/pattern-rules.md`, `docs/offline-pwa.md` | T-02, T-03 |

Pass this spec, the glossary and [SPEC-007](SPEC-007-cancellation-transparency.md) activity behavior to each task. Preserve SPEC-008's accepted local work separately. Before delivery inspect shared roadmap and glossary changes by hunk and exclude all SPEC-008 material.

## 4. Verification & Test Strategy

- AC-1 through AC-4 — Run `npm run test:playground`. Check all 16 selection combinations in each version against independent expected cent amounts. Verify the worked cases through rendered controls, including repeated toggles and switching.
- AC-5 and AC-6 — Run `npm run test:pwa` against the production build in Chromium and WebKit. Inspect request and storage changes, keyboard interaction, accessible names, live totals and narrow, desktop and zoomed layouts.
- AC-7 — Use `npm ci`, `npm run validate`, `npm run lint`, `npm run build` and `npx tsc --noEmit` before browser verification. Run `npm run test:contributions`, `npm run test:extension` and `npm run test:distribution`. Walk the three guides and compare the feature diff with the clean project baseline.

## 5. Risks & Rollback Plan

Separate due-today and recurring totals to prevent double counting. Mark all views as simulations and show charges even when unchecked. Revert the checkout feature and guidance, rebuild the PWA and verify the next offline refresh restores the three prior activities. No payment, data or extension migration is required.
