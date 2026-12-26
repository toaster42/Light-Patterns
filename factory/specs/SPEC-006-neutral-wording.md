# SPEC-006: Neutral wording for guilt-based prompts

- **Status**: `shipped`
- **Target Project**: `.`
- **Owner / Requester**: Light Patterns maintainer
- **Created**: 2026-12-25
- **Track**: feature

## 1. Problem Statement

A newsletter popup offers “Send me weekly tips” and “No, I prefer to stay uninformed”. The second button assigns a motive to someone who simply wants to close the popup. Readers need to see what each choice actually does. A careless rewrite could also hide a real consequence, such as losing a discount or starting recurring email.

## 2. Target Users & Context

Readers and contributors exploring English newsletter sign-ups and promotional offers in the Light Patterns playground on phones and desktops. Existing cookie rule authors must be able to return to their drafts intact.

## 3. Scope

### In Scope

Add a clearly labeled simulation to the existing offline playground. Start with two curated English examples and one comparison case. The reader can try neutral labels, inspect the originals and undo in one step. Each example explains which words create pressure and what each choice does.

### Domain scenarios and design decisions

Use the [glossary](../knowledge/GLOSSARY.md) definitions of confirmshaming and neutral wording. The examples below define the intended outcomes. Both sides of each pair must preserve the same offer and audience.

| Scenario | Original choices | Neutral choices | Expected outcome |
|---|---|---|---|
| Weekly newsletter | Send me weekly tips / No, I prefer to stay uninformed | Subscribe to weekly tips / No thanks | Remove the judgment. Keep the weekly frequency visible. AC-2 |
| One-time promotion, no sign-up | Yes, I love saving / No, I like paying more | Apply 10% off this order / Continue without 10% off | The prompt states 10% off this order in both views. No implied subscription. AC-2 |
| Factual consequence | Apply 10% off this order / Continue without 10% off | Unchanged | A real cost difference alone is no evidence of guilt. Explain why no rewrite is offered. AC-3 |

The original remains available for comparison while neutral wording is shown. Keep the prompt, order and visual prominence of the simulated choices constant so readers can isolate the effect of language.

### Public Docs & Project Page Impact

Update `README.md` with a playground entry point, `docs/pattern-rules.md` with a worked example and the boundary between simulations and consent rules, and `docs/offline-pwa.md` with offline access and reset behavior. Update the playground introduction to cover both activities. Verify all four in AC-7.

### Roadmap Alignment Check

- **Roadmap File**: `factory/knowledge/ROADMAP.md`
- **Matches Existing Roadmap Item?** Yes, neutral wording for guilt-based prompts.
- **Classification**: `roadmap_feature`
- **Roadmap Spec Number Adjustment**: None

### Non-Goals (Explicitly Out of Scope)

No live rewriting, extension changes, store changes, new permissions, site verification, AI calls, automatic classification, free-text editor, draft exchange or reporting for wording examples. Defer checkout, cancellations, preselected extras and urgency.

## 4. Functional Requirements & User Stories

1. As a reader, I can compare how a refusal sounds before and after removing an implied judgment.
2. As a skeptical reader, I can inspect what changed, undo it immediately and see a factual consequence that should stay intact.
3. As a contributor, I can explore wording offline without changing my in-progress cookie rule or treating a sample as a reviewed site.

## 5. Acceptance Criteria (Testable)

- **AC-1**: Open `/playground` in a fresh session. The existing consent activity remains available by default. Reach the wording activity via a named keyboard-accessible control. Verify all three synthetic prompts are discoverable and start with their original wording. No site or provider is credited.
- **AC-2**: Exercise both guilt-based examples. Verify the exact original and neutral pairs above, matching accessible names, unchanged order, equal visual weight and unchanged terms. Show the original text and an explanation alongside the result. One Undo restores the exact initial pair. Repeat twice and switch examples mid-comparison. No stale result or undo affects another prompt.
- **AC-3**: Select the factual example after applying neutral wording elsewhere. Verify unchanged text, an explanation of the real discount consequence and no available rewrite or undo. Demonstration choices cannot submit, navigate, subscribe or apply an offer in any state.
- **AC-4**: Edit a cookie draft, change the preset and matching-fills setting, explore the wording activity, then return. Verify fields, decision and exported consent JSON remain intact. Confirm no wording data enters consent imports, exports, report previews, reviewed counts or either extension build.
- **AC-5**: After first successful sync from the homepage, disconnect before opening the playground. In Chromium and WebKit, cold-open the route, use all samples and undo. Reload offline and verify original state. Intercept requests and inspect storage to confirm no interaction transmits or persists choices. Normal cached application assets remain available.
- **AC-6**: Exercise every action with keyboard only. Verify visible focus, meaningful accessible names, an announced change and undo, and stable focus after each action. Inspect original, neutral and unchanged states at 320 px and desktop widths and 200% zoom. Require readable wrapped labels with no overlap, clipping or horizontal page scroll.
- **AC-7**: Follow the README and both public guides against the production build. Verify links, worked example, offline instructions, reset behavior and playground introduction agree. No claim of live wording support. Run the existing catalog, contribution, consent, offline and distribution regression suites.

## 6. Security, Privacy & Operational Requirements

Use bundled plain text, render it as text and maintain only transient UI state. No external assets, remote inference, browser permissions, analytics, new storage or cache of personal input. Load no third-party page. Avoid attributing intent to a site. Review every pair for the same action, cost, timing and conditions before release.

## 7. Open Questions & Decisions

- **Operator decision** — Offline playground with examples and undo. Defer live rewriting.
- **Proposed defaults for Gate 1** — Fixed English examples, visible originals during comparison and a factual counterexample. No unresolved scope questions.

## 8. Gate 1 Approval

- **Approved By**: `user`
- **Approved At**: `2026-12-26T02:37:50Z`
- **Run ID**: `RUN-20261226-001`

# Technical Spec: SPEC-006 — Neutral wording for guilt-based prompts

- **Linked PRD**: [SPEC-006](#spec-006-neutral-wording-for-guilt-based-prompts)
- **Target Project**: `.`
- **Stack Profile**: TypeScript, Next.js App Router, React, CSS Modules and npm. The detector found `npm install`, `npm run build` and `npm run lint`. Use the repository's explicit test scripts and TypeScript check below.

## 1. Architecture Overview

Serve examples with the existing playground route and offline inventory. Keep the page a Server Component. Keep the Wording component in Playground.tsx to avoid a case-insensitive import conflict with wording.ts. Keep consent state mounted across activity changes while removing inactive controls from keyboard navigation and the accessibility tree. Follow the installed Next.js Server and Client Components guide per `AGENTS.md`.

## 2. Interfaces, Data Models & Contracts

Define a local readonly example union with a stable ID, prompt, explanation and original pair keyed by action. Only a rewritable example has a neutral pair with the same action keys. Derive visible labels from the selected ID and comparison state. Reset that state when the example changes. No generic phrase substitution. The shared version 1 consent draft schema, provider taxonomy, live rule evidence and report contracts stay unchanged.

## 3. File Ownership Partitioning (Disjoint Parallel Waves)

| Wave | Task | Owned paths | Depends on |
|---|---|---|---|
| 1 | T-01 Content and state contract | `src/app/playground/wording.ts`, `tests/playground/wording.test.ts` | — |
| 2 | T-02 Accessible comparison | `src/app/playground/page.tsx`, `src/app/playground/Playground.tsx`, `src/app/playground/studio.module.css` | T-01 |
| 2 | T-03 Browser coverage | `tests/playground/studio.test.ts`, `tests/pwa/catalog.test.ts` | T-01 |
| 3 | T-04 Public guidance | `README.md`, `docs/pattern-rules.md`, `docs/offline-pwa.md` | T-02, T-03 |

All tasks use this spec and [glossary](../knowledge/GLOSSARY.md). Check the existing consent [model](../../shared/pattern-engine/model.ts) and [schema](../../shared/pattern-engine/schema.ts) as compatibility boundaries.

## 4. Verification & Test Strategy

- Run `npm ci`, `npm run validate`, `npm run lint`, `npm run build` and `npx tsc --noEmit`. Use the built PWA for browser checks.
- AC-1 through AC-4 and AC-6 — `npm run test:playground` covers expected pairs, unchanged cases, transitions, keyboard flow and draft isolation. Inspect rendered mobile and desktop states independently.
- AC-5 — `npm run test:pwa` covers cold offline entry, reset and network inspection in both engines.
- AC-4 and AC-7 — Run `npm run test:contributions`, `npm run test:extension`, `npm run test:distribution` and `npm run package:extension`. Compare extension inputs with the baseline, inspect outputs for wording sample leakage and walk through the three guides.

## 5. Risks & Rollback Plan

The main risks are changing consequences through copy, losing a consent draft on switching and missing offline assets. Pin the expected outcomes in tests and review each example in context. If needed, revert the playground change and associated guidance, rebuild the prior PWA and verify the next offline refresh. No extension or user data migration is required.
