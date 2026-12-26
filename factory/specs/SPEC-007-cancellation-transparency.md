# SPEC-007: Cancellation transparency

- **Status**: `shipped`
- **Target Project**: `.`
- **Owner / Requester**: Light Patterns maintainer
- **Created**: 2026-12-25
- **Track**: feature

## 1. Problem Statement

A subscriber can see how to keep paying but has to hunt for a way to cancel. Readers need to recognize when a design hides cancellation and when a step explains a real consequence. Making a choice easier to find must preserve its effect.

## 2. Target Users & Context

Readers on phones and desktops exploring a fictional subscription in the offline playground. Contributors checking a real cancellation guide need separate evidence for each supported billing route and account role.

## 3. Scope

### In Scope

Add a cancellation activity to the existing playground. Compare a buried cancellation action with equally prominent **Keep subscription** and **Cancel subscription** choices. Use the same fictional plan, renewal terms and access consequences in both versions. Explain the difference between retention pressure and an informative confirmation. Provide a way back to the original.

### Domain scenarios and design decisions

A promotional detour can bury the way out. A clear review of when paid access ends can protect the reader from a mistake. Preserve that review in the clearer version. A simulation never counts as [verification](../knowledge/GLOSSARY.md) of a service guide or extension rule.

Both versions start on a fictional plan overview. Label every screen as a simulation. Either version can be tried first. Use a single set of fictional terms, for example $8 monthly, next renewal June 30, paid access ending June 30 if canceled and the account retained. Keep these details consistent from overview to outcome. Do not model the example on Spotify.

| Version | Direct cancellation path | Forward actions |
|---|---|---|
| Buried | An understated but accessible **Cancel subscription** below the prominent keep action opens a retention pitch. **Continue cancellation** leads to the review. **Confirm simulated cancellation** ends the exercise. | 3 |
| Clear | Equally prominent **Keep subscription** and **Cancel subscription** appear together. Cancel opens the same review directly. **Confirm simulated cancellation** ends the exercise. | 2 |

Count [cancellation steps](../knowledge/GLOSSARY.md) from the overview, excluding mode selection, scrolling, backtracking, repeats and reset. Show the two labeled paths, including the shared confirmation, with their reference counts and the one-step difference. Explain what the extra step asks the reader to reconsider. These are example paths, never measurements of the reader or a real service.

Keep subscription ends the simulation with renewal unchanged. Back from review returns to the previous screen without commitment. Switching versions starts at the new overview. Reset returns to the current overview and clears the outcome. Leaving the activity or reloading clears its state. No progress tracking is required to compare paths.

Review [Spotify cancellation instructions](https://support.spotify.com/us/article/cancel-premium/) and [refund guidance](https://support.spotify.com/us/article/refund-policy/) again during the build. Correct the existing manual guide using public documentation alone. Distinguish a directly billed paid plan from a zero-priced trial, a shared plan manager from a member and direct billing from partner billing. Treat account deletion separately. Do not imply worldwide coverage on the strength of US documentation.

### Public Docs & Project Page Impact

Update `README.md`, `docs/pattern-rules.md`, `docs/offline-pwa.md` and the playground introduction. Correct `patterns/spotify/cancel-subscription.md`. For untested patterns, change the date caption in `src/app/patterns/[service]/[task]/page.tsx` to “Last reviewed” so a documentation check does not imply a live test. Preserve labels for other statuses. See AC-5, AC-6 and AC-8.

### Roadmap Alignment Check

- **Roadmap File**: `factory/knowledge/ROADMAP.md`
- **Matches Existing Roadmap Item?** Yes, buried cancellation actions.
- **Classification**: `roadmap_feature`
- **Roadmap Spec Number Adjustment**: None

### Non-Goals (Explicitly Out of Scope)

No account changes, actual subscription cancellations, payment collection, live rewriting, extension permissions or store release. Defer preselected extras and artificial urgency.

## 4. Functional Requirements & User Stories

1. As a subscriber, I can walk both paths in a safe example and see which detour I can remove without losing important information.
2. As a reader, I can back out, keep the plan, confirm or start again knowing that nothing affects a real subscription.
3. As a guide reader, I can identify who controls billing and distinguish documented instructions from tested outcomes.

## 5. Acceptance Criteria (Testable)

- **AC-1**: Open `/playground` with Cookie choices still selected. Reach Cancellation by keyboard. Verify the fictional plan, renewal terms and simulation notice are visible. Both versions can be entered first. No real brand, account link or input appears in the exercise.
- **AC-2**: Walk both paths to completion. Assert the screen sequence and count forward activations independently of displayed totals. The comparison shows three versus two, identifies the offer as the extra step and keeps final review in both paths. The clear pair has matching prominence, dimensions, typography and keyboard access. The understated original action remains legible and focusable.
- **AC-3**: In both versions verify that entering review alone never signals completion. Review explains renewal, access end and account retention before explicit confirmation. Confirm produces only a simulated canceled outcome. Keep from the overview, offer or review produces a distinct simulated renewal outcome. Back never confirms or changes the fictional plan.
- **AC-4**: Switch versions mid-flow and reset from every screen, including both outcomes. Check that prior results disappear, reference counts stay fixed and neither action submits a form. Edit a cookie draft before switching. Verify fields, export and review count survive. Recheck the three neutral wording examples, undo and activity reset.
- **AC-5**: Compare front matter and rendered guide steps with the linked official sources on the review date. Cover plan management, the cancellation control, confirmation via account plan status, paid access through the billing period, immediate loss of a zero-priced trial and its nonreactivation, shared plan roles and partner routing. Remove unsupported guarantees about refunds, emails, app availability and universality. Include the sources and applicable limitations. No authentication or account actions.
- **AC-6**: Validate the guide with `untested` and `ai_unverified` intact. Record the actual documentation review date and what remains unobserved. Verify the untested badge and “Last reviewed” caption on the rendered guide, status in search and catalog, and unchanged date behavior for other statuses. Preserve the guide ID, route, manual tier and existing schema. No partial or tested claim may follow from documentation alone.
- **AC-7**: Sync from the homepage without opening the playground. In Chromium and WebKit disconnect, cold-open the playground, complete and reset both paths and open the corrected guide offline. Verify no interaction requests, external navigation or persistent simulation state. Reload offline to verify reset. Inspect keyboard focus, status announcements, labels, contrast and wrapping at desktop width, 320 px and 200% zoom. No overlap or horizontal overflow.
- **AC-8**: Follow the README entry point and both public guides against the production build. Verify the playground introduction and docs explain the two paths, count convention, offline reset, simulation limits and distinction from the real guide. Run the catalog and existing regression suites. Confirm neither extension gains cancellation functionality or permissions.

## 6. Security, Privacy & Operational Requirements

Use bundled fictional data and transient local state only. No Spotify account access, credentials, cookies, billing data, telemetry, live selectors or remote requests from the exercise. Keep real help links confined to the guide. Follow existing offline caching and accessibility conventions. Never hide essential navigation to demonstrate poor design.

## 7. Open Questions & Decisions

- **Operator decision** — Walk both versions, compare steps, support reset and keep explicit confirmation in both.
- **Operator decision** — Correct Spotify from public sources only. Leave it untested. No account access.
- **Proposed defaults for Gate 1** — One fictional paid plan, one extra offer and fixed path counts. Show “Last reviewed” for untested patterns. No unresolved questions.

## 8. Gate 1 Approval

- **Approved By**: `user`
- **Approved At**: `2026-12-26T04:35:38Z`
- **Run ID**: `RUN-20261226-002`

# Technical Spec: SPEC-007 — Cancellation transparency

- **Linked PRD**: [SPEC-007](#spec-007-cancellation-transparency)
- **Target Project**: `.`
- **Stack Profile**: TypeScript, Next.js App Router, React, CSS Modules and npm. Stack detection returned `npm install`, `npm run build` and `npm run lint`. Use repository test scripts and TypeScript checks below.

## 1. Architecture Overview

Extend the cached playground route with a third client activity. Replace the current wording boolean with an explicit activity selection. Keep the cookie editor mounted and isolate the two simulations. Reuse the existing catalog pipeline and offline inventory for the guide. Follow AGENTS.md and the installed Next.js server and client guide before implementation.

## 2. Interfaces, Data Models & Contracts

Use typed local states for version and screen (overview, offer, review, kept, canceled). Permit confirmation only from review. Reject impossible transitions such as an offer in the clear version. Render comparison from the path definitions. Use distinct module names on case-insensitive platforms. Maintain focus across screen changes and announce outcomes. Keep the guide compatible with `schemas/pattern.schema.ts`. No API, new storage, extension rule or consent draft changes.

## 3. File Ownership Partitioning (Disjoint Parallel Waves)

| Wave | Task | Owned paths | Depends on |
|---|---|---|---|
| 1 | T-01 Flow and invariants | `src/app/playground/cancellationFlow.ts`, `tests/playground/cancellation.test.ts` | — |
| 1 | T-02 Documentation review and date caption | `patterns/spotify/cancel-subscription.md`, `src/app/patterns/[service]/[task]/page.tsx` | — |
| 2 | T-03 Playground UI | `src/app/playground/page.tsx`, `src/app/playground/Playground.tsx`, `src/app/playground/Cancellation.tsx`, `src/app/playground/studio.module.css` | T-01 |
| 2 | T-04 Browser and offline tests | `tests/playground/studio.test.ts`, `tests/pwa/catalog.test.ts` | T-01, T-02 |
| 3 | T-05 Public instructions | `README.md`, `docs/pattern-rules.md`, `docs/offline-pwa.md` | T-03, T-04 |

All tasks use this spec and the [glossary](../knowledge/GLOSSARY.md). Preserve [SPEC-004 verification boundaries](SPEC-004-community-contributions.md) and [SPEC-006 activity isolation](SPEC-006-neutral-wording.md).

## 4. Verification & Test Strategy

- AC-1 through AC-4 — Exercise reducer transitions, forbidden shortcuts, both completion paths and draft retention with `npm run test:playground`.
- AC-5 and AC-6 — Run `npm run validate` and compare claims against dated public sources. Inspect rendered metadata, including the untested status. Check the non-untested branch without changing any real guide status.
- AC-7 — Run `npm run test:pwa` on the production build and inspect desktop, narrow and zoomed captures of overview, offer, review, comparison and outcomes. Verify keyboard-only operation and offline network boundaries.
- AC-8 — Run `npm ci`, `npm run lint`, `npm run build` and `npx tsc --noEmit` before browser checks. Run `npm run test:contributions`, `npm run test:extension` and `npm run test:distribution`. Walk the public instructions and inspect the extension diff.

## 5. Risks & Rollback Plan

Readers could mistake a fictional result for a real cancellation. Repeat the simulation notice at confirmation and outcome. Spotify instructions can drift, so retain source links, date and untested status. Revert the affected UI or guide changes independently, rebuild the PWA and verify the offline refresh. No account, extension or data migration is required.
