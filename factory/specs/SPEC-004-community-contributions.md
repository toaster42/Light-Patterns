# SPEC-004: Community contributions

- **Status**: `shipped`
- **Target Project**: `.`
- **Owner / Requester**: Light Patterns maintainer
- **Created**: 2026-12-25
- **Track**: feature

## 1. Problem Statement

The extension opens a blank GitHub issue. The playground creates local JSON, but a contributor must discover how to turn an observation into a proposal and learn what happened to it. Maintainers need reproducible evidence before changing the catalog or a live rule.

## 2. Target Users & Context

Readers can describe a problem without authoring a rule. Contributors can supply a suggested correction. Maintainers need to distinguish reports, reproducible findings and changes actually released.

## 3. Scope

### In Scope

Contributors preview reports locally, then submit and follow them through public GitHub Issues and linked pull requests. Support new and broken consent rules as well as new and outdated service guides and migrations, with separate review checklists.

- Prepare a report locally, check for duplicates, review exactly what will be shared and deliberately hand it off.
- Give a reviewer a reproducible example, a checklist and a way to communicate the outcome.
- Show how a contributor can follow progress through review and release.

### Domain scenarios and design decisions

Use the [glossary](../knowledge/GLOSSARY.md). A report of an unrecognized banner is useful even if the reporter cannot create a valid provider draft. A duplicate points to the original discussion. A closed report alone never authorizes a change. An approved banner variant conveys no assurance about a service guide.

### Public Docs & Project Page Impact

Update `README.md`, `docs/pattern-rules.md` and a new `CONTRIBUTING.md` with reporting, privacy, review, status and correction examples. Include the PWA and companion entry points and explain offline limits in `docs/offline-pwa.md`.

### Roadmap Alignment Check

- **Roadmap File**: `factory/knowledge/ROADMAP.md`
- **Matches Existing Roadmap Item?**: Yes, the current contributor workflow milestone.
- **Classification**: `roadmap_feature`
- **Roadmap Spec Number Adjustment**: None

### Non-Goals (Explicitly Out of Scope)

Extension store distribution, additional browsers, automatic consent actions, new detection providers, automated publication of submissions and changes to the existing evidence threshold.

## 4. Functional Requirements & User Stories

1. As a reader, I can find similar reports and describe what I observed without providing credentials or a page capture.
2. As a contributor, I can preview, edit or discard my proposal before any external handoff.
3. As a maintainer, I can request evidence, identify duplicates, record a decision and connect an accepted proposal to the actual change.
4. As a reporter, I can distinguish a proposed correction, a reviewed change and a released fix.

## 5. Acceptance Criteria (Testable)

- **AC-1**: A contributor can reach the reporting workflow from the PWA and the companion. A missing provider match permits a plain-language report. No report changes the current page.
- **AC-2**: In an instrumented session, preview, edit and cancel make no external requests. No browser history, session data, page HTML, account data or screenshots are gathered. A synthetic private query and fragment never appear in generated output. Closing the flow sends nothing.
- **AC-3**: A valid playground proposal round-trips through the current draft schema and remains a simulation. Reject unsupported versions, arbitrary selectors, claimed review fields and inputs over 64 KiB. Retain the last valid draft after failure.
- **AC-4**: Verify that a contributor can review and copy the exact report locally, then open a public GitHub issue form with no report content in the URL. Test an abandoned handoff and an offline attempt. Local preparation works after catalog sync. No silent retry, automatic posting or false success message occurs.
- **AC-5**: Walk through a new report, a request for more information, a duplicate linked to its original and a declined report with rationale. A reader can locate each outcome and distinguish it from a released change.
- **AC-6**: Exercise both review checklists. For a broken consent rule, require the exact variant, before and after evidence, matching fixture and successful undo. A missing or stale evidence digest blocks release. For an outdated cancellation guide, record the affected step, scope, date, observed outcome and limitations. A partial migration check cannot establish end-to-end verification. A banner approval never changes a guide's verification status. Existing exact-match and undo behavior still pass.
- **AC-7**: At 360px and 1280px verify keyboard operation, focus return, announced validation errors and readable light and dark states. The companion retains its existing permissions.
- **AC-8**: Follow the README and contribution instructions from a clean checkout with synthetic data. Validate all internal links and examples, including privacy warnings, a correction path, review instructions and offline limitations.

## 6. Security, Privacy & Operational Requirements

Keep input local until the contributor chooses to share. Treat contributor text as untrusted plain text. Never execute submitted scripts, fetch reported URLs automatically or rely on self-asserted approval. Use synthetic examples in tests. Keep reports and status data outside the public offline snapshot.

## 7. Open Questions & Decisions

- [x] Contributors preview reports locally before sharing. Public GitHub Issues hold discussion and progress, and linked pull requests document proposed changes.
- [x] Support consent rules and service guides including migrations, with separate review checklists for each contribution type.

## 8. Gate 1 Approval

- **Approved By**: `user`
- **Approved At**: `2026-12-26T00:08:52Z`
- **Run ID**: `RUN-20261225-001`

# Technical Spec: SPEC-004 — Community contributions

- **Linked PRD**: [SPEC-004](SPEC-004-community-contributions.md)
- **Target Project**: `.`
- **Stack Profile**: TypeScript and npm on T3 Code. Next.js 16 App Router, React 19, Zod, Chromium Manifest V3, Playwright and GitHub Actions. The detector found install, build and lint. Existing scripts provide the additional checks below.

## 1. Architecture Overview

Use GitHub Issues for public discussions and linked pull requests for reviewed changes. Let GitHub handle identity, submission and history. Keep the PWA usable without sign-in. Offer copyable text if the reporter is offline or cannot open GitHub. No repository credentials in either client.

Keep the existing blank issue link in the popup. Add an explicit link to a local preparation flow on the PWA using its configured origin. Pass no current-tab details. The PWA and playground share a preview component and a plain-text formatter. Include the preparation UI in the existing offline snapshot, using the current app shell where possible. Keep drafts in memory until explicitly copied or exported.

## 2. Interfaces, Data Models & Contracts

- Suggested report fields include category, public identifier, expected and observed behavior, reproduction steps, optional language and region, and an optional proposed correction. Never require account identifiers. Show contributors a privacy warning before copying. Block query-bearing URLs and fragments in structured page fields. Warn that free text still needs manual review.
- A contributor can copy a reviewed summary and open a fixed GitHub issue form separately. No report content in a link, analytics, browser storage or route parameters. Include duplicate search, an editable preview and a way back without losing work. Opening a form never claims the issue was filed.
- Use separate issue forms for consent rules and catalog contributions. Give each its own review checklist. Record disposition, evidence, next action and canonical issue or PR in a maintainer response. Use release links for delivered changes. Demonstrate the workflow with synthetic examples without posting to the public repository.
- Consent reports may include an explicitly selected version 1 draft validated by `shared/pattern-engine/schema.ts`. Only reviewed rule changes with matching evidence and fixtures can ship. Keep `approved` and `retired` distinct from issue state. Verify reversibility without selecting consent.
- For catalog corrections, record service, task or migration, affected step, test date, scope and limitations. Preserve `tested`, `partial`, `untested` and `outdated` from `schemas/pattern.schema.ts`. A partially checked migration cannot be presented as end-to-end tested. Do not require contributors to perform irreversible account actions.

## 3. File Ownership Partitioning (Disjoint Parallel Waves)

| Wave | Owner | Proposed files | Depends on |
|---|---|---|---|
| 1 | Report contract | `shared/contributions/**`, formatter tests | Approved decisions, glossary and existing schemas |
| 2 | PWA | `src/components/contributions/**`, `src/app/page.tsx`, `src/app/playground/**`, offline inventory if needed | Contract |
| 2 | Companion | `extension/popup/**`, `extension/build/index.ts`, `extension/tests/**` | Contract |
| 2 | Maintainer workflow | `.github/ISSUE_TEMPLATE/**`, `.github/pull_request_template.md`, `CONTRIBUTING.md` | Contract |
| 3 | Integration | `tests/pwa/**`, `tests/playground/**`, `package.json`, `.github/workflows/validate-catalog.yml`, `README.md`, `docs/pattern-rules.md`, `docs/offline-pwa.md` | All wave 2 outputs |

## 4. Verification & Test Strategy

- AC-1 to AC-4. Exercise the report formatter and both entry points with synthetic data. Intercept outbound traffic, verify the target and payload, exercise clipboard denial, and reopen the synced PWA offline.
- AC-5 and AC-6. Validate issue templates and walk through synthetic review histories, including duplicates, a rejected proposal, evidence mismatch and partial guide verification. Check independent rule and catalog validation failures.
- AC-7 and AC-8. Run keyboard and responsive checks in Chromium and WebKit, compare manifest permissions, and follow the documentation from a clean copy.
- Run `npm install`, `npm run validate`, `npm run build`, `npm run lint`, `npx tsc --noEmit`, `npm run test:extension`, `npm run test:playground` and `npm run test:pwa`. Include new formatter tests in CI. Use no live issue submissions or consent choices in automation.

## 5. Risks & Rollback Plan

Public reports can expose private details. Keep sharing deliberate and explain how to edit a report and contact maintainers for removal. A regional difference may prevent reproduction. Record uncertainty and request more evidence. Revert entry points and templates together if the handoff fails, retain existing discussions and evidence, and publish a replacement offline snapshot through the normal release process.

## Gate 2 implementation notes

A catalog update in another tab could erase an unsent report. The offline client now defers its refresh until the open dialog closes. The staged update test covers preservation and subsequent refresh. Hosted form verification and production deployment follow the maintainer's merge.
