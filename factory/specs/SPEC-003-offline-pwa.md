# SPEC-003: Installable PWA and offline search

- **Status**: `shipped`
- **Target Project**: `.`
- **Owner / Requester**: Light Patterns maintainer
- **Created**: 2026-12-24
- **Track**: feature

## 1. Problem Statement

People moving between services need dependable access to the instructions while switching devices or losing connectivity. Pagefind builds an index but the homepage has no search control. A local manifest and service worker are unfinished, the referenced icons are missing, and the extension's default guide links require a local server.

## 2. Target Users & Context

Mobile and desktop catalog readers, people following migration checklists, and Chromium companion users opening guides. Browsing without installation must remain possible. External account actions still require the service's own website and connectivity.

## 3. Scope

### In Scope

- Branded metadata, regular and maskable icons, a root manifest, standalone launch and platform-appropriate installation guidance.
- Client-side Pagefind search across service guides and migrations with accessible results, verification status, empty and unavailable states.
- Offline readiness, last successful refresh, recovery from interrupted updates and a way to clear offline content.
- Keep the shared pattern engine and all existing guide URLs compatible with the companion.

### Public Docs & Project Page Impact

- Update `README.md` and add `docs/offline-pwa.md` for installation, offline coverage, updates, privacy, troubleshooting, deployment, rollback and extension configuration.
- Update `src/app/layout.tsx`, `src/app/page.tsx`, app metadata, icons and offline messaging. Preserve existing guide, migration and playground entry points.

### Roadmap Alignment Check

- **Roadmap File**: `factory/knowledge/ROADMAP.md`
- **Matches Existing Roadmap Item?**: `Yes` — PWA completion moved from Next to Now after SPEC-002 merged.
- **Classification**: `roadmap_feature`
- **Roadmap Spec Number Adjustment**: `None`

### Non-Goals (Explicitly Out of Scope)

Accounts, cloud sync, persistent checklist or draft storage, notifications, analytics, app store distribution, automated account actions and caching third-party pages.

## 4. Functional Requirements & User Stories

1. As a reader, I can install Light Patterns or continue using my browser without dismissing repeated prompts.
2. As a subscriber, I can find cancellation and export instructions by service or task and check how well they were verified.
3. As a traveler, I can tell which resources are ready offline, when they last refreshed and whether a step requires a connection.
4. As a contributor, I can publish updated content without stranding returning readers on an obsolete build.

## 5. Acceptance Criteria (Testable)

- **AC-1**: In the production build, verify the manifest link, root scope, start URL, standalone display, branded page title and real PNG dimensions for 192px and 512px icons plus a maskable icon. Remove starter branding. Check Chromium installability and standalone launch where available. Document manual installation on iOS without assuming a prompt API.
- **AC-2**: Search for Spotify cancellation, library export and YouTube Music migration. Verify the expected guide or migration is present with the correct route and catalog verification status. Confirm no-result, clear, keyboard activation and index-failure behavior. The browse list remains usable if search fails.
- **AC-3**: Confirm all four current guide and migration routes are indexed exactly once. Add a synthetic catalog entry during testing and confirm the rebuilt index and route inventory include it without editing a hardcoded URL list.
- **AC-4**: In a fresh browser profile visit only the homepage and wait for confirmed readiness. Block all network access, close the tab, reopen the app and directly load every guide, migration and the playground. Run a new search, open its result and round-trip a local draft. Verify styled pages and interactive controls with no network dependency.
- **AC-5**: Interrupt first sync and simulate quota failure. Never show ready for a partial snapshot. Show a recoverable state, successful retry and last successful refresh time. Distinguish snapshot age from the guide's original verification date and status. Label internet-dependent steps.
- **AC-6**: Publish two synthetic builds against one test origin. When the second sync fails, the first remains usable offline. After a successful refresh, new content, removed routes and search results agree across tabs. Do not force a reload that discards an active checklist or unsaved draft. Clearing offline data removes only Light Patterns caches and readiness metadata.
- **AC-7**: Inspect cache keys, storage and network requests. Exclude third-party content, query-bearing private URLs, imported files, draft contents, checklist state and search terms. Searches and draft processing stay local. Test offline fallback for an unknown route and normal online 404 behavior.
- **AC-8**: Verify keyboard navigation, focus, screen-reader status announcements, light and dark legibility, and no clipped controls at 360px and 1280px. Test Chromium and WebKit for web flows. Record any untested physical-device installation steps explicitly.
- **AC-9**: Before Gate 2, deploy a Vercel HTTPS preview of the release candidate. Verify manifest, icons, worker scope and refresh headers, first sync, offline search and a direct guide reload on the preview. Build the companion with the preview origin and verify guide links. Keep production unchanged.
- **AC-10**: From a clean checkout, follow both public docs and run production PWA tests alongside catalog, companion and playground checks. Document the Gate 2 production promotion and rollback procedure. After approval, verify the production URL and confirm a release companion build links there without shipping localhost or a preview host.

## 6. Security, Privacy & Operational Requirements

Cache only enumerated public same-origin resources. Exclude private responses, redirects to authentication, errors, non-GET requests and external account destinations. Service worker registration is production-only. A user can browse online when storage is unavailable. Never treat a saved page as proof that a service action succeeded. Keep credentials, deployment tokens and local Vercel metadata out of Git.

## 7. Open Questions & Decisions

- Confirmed by the user — sync the complete public catalog, search and playground after the first successful online visit.
- Confirmed by the user — Vercel preview for QA, then production after Gate 2 approval. Verify the intended account and project before deployment. Use the CLI session if available.
- Proposed default — automatic initial sync with visible progress, a manual retry and a user-controlled reload for updates. Readiness applies to the current browser profile and can lapse if storage is evicted.

## 8. Gate 1 Approval

- **Approved By**: `user`
- **Approved At**: `2026-12-24T23:37:56Z`
- **Run ID**: `RUN-20261224-003`
# Technical Spec: SPEC-003 — Installable PWA and offline search

- **Linked PRD**: `factory/specs/SPEC-003-offline-pwa.md` (above)
- **Target Project**: `.`
- **Stack Profile**: TypeScript, npm, Next.js 16 App Router with Turbopack, React 19, Serwist, Pagefind, Playwright and Vercel. Stack detection reports build and lint. The project also supplies catalog and browser tests.

## 1. Architecture Overview

```mermaid
flowchart LR
    Catalog[Validated catalog] --> App[Next production build]
    App --> Index[Pagefind index]
    App --> Inventory[Versioned public inventory]
    Index --> Inventory
    Inventory --> Worker[Root service worker]
    Worker --> Cache[Complete offline snapshot]
    Cache --> UI[Catalog, search and playground]
```

Reconcile the local manifest, worker, nested Next configuration, ignore rules and TypeScript changes with the installed Next guides. Use the active root configuration, preserve existing Turbopack behavior and emit the worker after search generation. Prefer Serwist with a separate worker build if needed. Verify the final hosted artifacts include Pagefind and worker files. Avoid broad default caching.

## 2. Interfaces, Data Models & Contracts

- Root `src/app/manifest.ts` describes the app and assets. Register `/sw.js` at scope `/`. Read the installed progressive web app, metadata and routing guides before writing code.
- Generate a versioned inventory from catalog routes and built assets, including the playground, shell, offline fallback, local fonts, styles, scripts, Pagefind runtime, WASM and all index fragments. Verify both direct loads and in-app navigation. Never serve a document in place of a Next flight response.
- Readiness tracks build ID, phase, completed and total resources, last successful sync and a safe failure reason. Stage new resources separately. Commit readiness only after successful validation. Retain old resources while existing clients need them.
- Load search locally and map result URLs back to validated catalog records for status and date. Keep raw queries out of URLs and telemetry. Preserve native links as a fallback.
- Keep the extension's existing `PWA_ORIGIN` contract. A preview build uses its HTTPS origin and production uses the confirmed stable origin. No automatic extension publication.

## 3. File Ownership Partitioning (Disjoint Parallel Waves)

| Wave | Task ID | Title | Owned Paths | Depends On |
|---|---|---|---|---|
| 1 | T-01 | Build inventory and integration | `next.config.ts`, `src/app/next.config.ts`, `scripts/pwa/**`, `package*.json`, `tsconfig.json`, `.gitignore` | — |
| 2 | T-02 | Worker, sync and fallback | `src/app/sw.ts`, `src/app/offline/**`, `src/lib/offline/**` | T-01 |
| 2 | T-03 | Manifest, icons and installation | `src/app/manifest.ts`, `src/app/manifest/**`, `src/app/layout.tsx`, `src/app/favicon.ico`, `public/icons/**`, `src/components/install/**` | T-01 |
| 2 | T-04 | Local search and result metadata | `src/components/search/**`, `src/lib/search/**`, `src/app/patterns/**`, `src/app/migrations/**` | T-01 |
| 3 | T-05 | Homepage, registration and readiness | `src/app/page.tsx`, `src/components/offline/**`, `src/app/globals.css` | T-02, T-03, T-04 |
| 4 | T-06 | Verification, preview and documentation | `tests/pwa/**`, `.github/workflows/validate-catalog.yml`, `README.md`, `docs/offline-pwa.md`, `vercel.json` if needed | T-05 |

## 4. Verification & Test Strategy

- Run `npm ci`, `npm run validate`, `npm run lint`, `npm run build`, `npx tsc --noEmit`, `npm run test:extension` and `npm run test:playground`. Ensure CI changes cover all new paths.
- Add `npm run test:pwa` using a production server, isolated browser contexts, a two-version test origin and controlled request failures. Map manifest and indexing checks to AC-1–3, cold offline restarts and failure recovery to AC-4–7 and accessibility screenshots to AC-8.
- For AC-9–10 record the preview URL, tested revision, direct routes, cache inventory, extension targets and documentation checks. Keep production smoke results separate from the pre-release receipt.

## 5. Risks & Rollback Plan

Version skew between Next assets and Pagefind can break offline search. Test updates with open tabs and reject incomplete snapshots. Storage limits and installation support vary. Preserve online access and show honest status. For a rollback, restore the known-good deployment and ship a replacement worker at the same URL that retires broken caches. Verify recovery from an already-controlled browser.

## Gate 2 implementation notes

The approved QA deployment used a separate temporary public Vercel project because the first deployment must target production. The main project receives the reviewed source after checks pass. The service worker uses esbuild and the native worker lifecycle for explicit snapshot staging. Pagefind collects canonical HTML from both local and Vercel prerenders.
