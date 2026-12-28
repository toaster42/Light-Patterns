# SPEC-012: Playlist transfer review

- **Status**: `gate1_approved`
- **Target Project**: `.`
- **Owner / Requester**: Light Patterns maintainer
- **Created**: 2026-12-27
- **Track**: feature

## 1. Problem Statement

The [Spotify migration](../../migrations/spotify-to-yt-music.yaml) prepares a private track list. Step 3 asks readers to compare the destination manually and keep their own notes. A plausible recording can be the wrong version, and one destination entry can conceal a missing duplicate. Readers need to know exactly what remains unresolved before deciding whether to keep both services.

## 2. Target Users & Context

Readers with a [SPEC-011](SPEC-011-local-playlist-preparation.md) prepared JSON file, plus anyone practicing offline without an account. The review records the reader's observations. It cannot inspect either service or establish that a transfer succeeded.

## 3. Scope

### In Scope

Add **Review transfer** at the existing YouTube Music step. Offer **Try example**, **Open prepared list** and **Resume review**. Start from an explicit file choice so step 2 can remain independent. No sign-in or destination export is required.

Show each source playlist and its items in original order. For each prepared track let the reader compare title, artist, album and version with a destination entry. In the example, display numbered fictional destination entries alongside the source. For a personal review, the reader enters the destination playlist label and item number from their own comparison, with optional recording details. Explain that an item number distinguishes repeated copies. Never search a service or assign matches automatically.

### Domain scenarios and design decisions

Each [source occurrence](../knowledge/GLOSSARY.md) occupies one bucket. A prepared track starts **Unreviewed**. The reader can change or reset its decision. Status text and totals remain visible when filtering or paging.

| State | Meaning | Edge case |
| --- | --- | --- |
| Found | Reader confirms the intended recording at a specific destination position. | A second source copy needs a different destination occurrence. Prevent double assignment and identify the existing assignment. |
| Uncertain | A possible match needs checking. | A live recording, two plausible candidates or a missing artist never becomes Found by default. |
| Missing | Reader checked and could not locate this occurrence. | A track with no decision remains Unreviewed. |
| Intentionally skipped | Reader deliberately leaves a prepared track out. | Can be reversed. Preserve the original track. |
| Preparation skip | Read-only omission carried from step 2 with its reason. | An unsupported item cannot receive a match or a reader decision. |

Show totals per playlist and overall. Source total equals Found + Uncertain + Missing + Intentionally skipped + Unreviewed + Preparation skips. **Needs attention** includes Unreviewed, Uncertain and Missing. Keep both skip counts visible separately. Artist flags are context, never extra entries. Zero items needing attention does not certify a successful transfer or unlock cancellation.

#### Worked example for acceptance

Use a dedicated synthetic fixture based on the step 2 example. Keep the existing four-track preparation sample unchanged. The fictional destination has playlist A with (1) Southbound by Fern Atlas, studio recording, (2) Southbound by Fern Atlas, live, (3) Canal lights by Vale and (4) Canal lights by North. Playlist B has (1) Paper boats by Ink, live, and (2) Evening bell by Lake. B2 is extra and does not change source totals.

| Source playlist and position | Source metadata | Example manual decision |
| --- | --- | --- |
| Window seat 1 | Southbound, Fern Atlas, studio | Found at A1 |
| Window seat 2 | Episode | Preparation skip, unsupported item |
| Window seat 3 | Canal lights, missing artist | Uncertain between A3 and A4 |
| Window seat 4 | Southbound, Fern Atlas, studio | Missing second studio copy. A1 is taken and A2 is live. |
| Kitchen radio 1 | Coffee for two, The Junipers | Intentionally skipped |
| Kitchen radio 2 | Blank title | Preparation skip, invalid title |
| Kitchen radio 3 | Paper boats, Ink, studio | Uncertain about B1, the live version |
| Kitchen radio 4 | High tide, Harbor | Leave unreviewed before saving |

Expected snapshot after these choices: eight source items, one found, two uncertain, one missing, one intentional skip, one unreviewed and two preparation skips. Four need attention. Resume and mark High tide missing. Missing becomes two, Unreviewed becomes zero and four still need attention.

### Public Docs & Project Page Impact

Update `README.md`, `docs/offline-pwa.md`, `migrations/spotify-to-yt-music.yaml`, `patterns/youtube-music/import-library.md` and the migration runner. Walk through preparing, comparing, saving, resuming and clearing. Distinguish personal review files from public contribution reports. Preserve guide statuses, dates and cancellation guidance.

### Roadmap Alignment Check

- **Roadmap File**: `factory/knowledge/ROADMAP.md`
- **Matches Existing Roadmap Item?** Yes, review the transfer after SPEC-011.
- **Classification**: `roadmap_feature`
- **Roadmap Spec Number Adjustment**: None. Live verification remains SPEC-013.

### Non-Goals (Explicitly Out of Scope)

No real account access, service integration, destination file importer, automatic matching, music downloads, audio playback, account writes, automatic persistence, public sharing or cancellation. No changes to the preparation format, extension, CI, local SPEC-008 work or deployment.

## 4. Functional Requirements & User Stories

1. I can practice comparing a mixed source and destination without an account.
2. I can tell which copies are missing and revise a decision without losing other work.
3. I can save a partial review, leave, and later resume offline from a single private file.

## 5. Acceptance Criteria (Testable)

- **AC-1**: Open step 3 after homepage-only sync and disconnection in Chromium and WebKit. Try the example and open a real-format synthetic SPEC-011 download. Both start without an account or automatic matches. The original step 2 sample still produces four included tracks and two skips.
- **AC-2**: Reproduce all eight worked rows and the stated totals. Test same-named playlists, empty playlists, duplicate titles, gaps occupied by preparation skips and destination-only entries. Preserve source order and both skip reasons. Count each source position exactly once.
- **AC-3**: Assign A1, try to reuse it for the second copy and verify the conflict leaves both decisions intact. Undo the first assignment and reuse A1. Distinct destination playlists can each have an item 1. Require explicit confirmation for Found. Preserve uncertain candidates and missing-artist flags.
- **AC-4**: Filter to Needs attention, page across results, edit and reset decisions, then restore the full list. Recompute totals without losing hidden items. Keep the next decision accessible when a row leaves the filter. No decision changes the migration checklist, safety gate, guide status or cancellation link.
- **AC-5**: Save the partial example explicitly, clear it and reload. Resume from the single downloaded file without reopening the prepared list. Compare source metadata, skip reasons, decisions, candidates and counts against an independent expected fixture. Apply the High tide change and verify the new counts. Repeat with personal-mode synthetic input. Downloads must distinguish sample from personal review.
- **AC-6**: Refuse wrong file kinds, unknown versions, malformed UTF-8 or JSON, excessive sizes, missing or repeated source positions, conflicting assignments, invalid states and decisions on preparation skips. Failed open, replacement cancellation and picker cancellation preserve the active review. Confirm before discarding unsaved edits. Valid retry succeeds.
- **AC-7**: Exercise offline open, edit, save and resume with unique synthetic markers and markup-like titles. Render them as inert text. Verify no private values in network requests, browser persistence, logs, page URLs, error text or contribution drafts. Clear, navigation and reload discard working state, including on browser Back. Release temporary download URLs. Explicitly saved files remain on disk.
- **AC-8**: Complete the worked flow by keyboard, including paging, conflicts and recovery. Check visible focus, named controls, announced count changes and text labels independent of color at desktop, 320 px and 200% zoom. Verify bounded rendering at 50,000 entries.
- **AC-9**: Follow the README, offline instructions, migration and import guide against production output. Confirm the manual handoff and privacy warnings, unchanged verification statuses, existing preparation download contract and locked cancellation gate. Pass catalog, type, lint, build and regression checks.

## 6. Security, Privacy & Operational Requirements

Use synthetic metadata exclusively for development and QA. Explain before opening or saving that the report contains private playlist details in readable JSON. Keep the working copy in memory. Save only on explicit action, with a generic filename. Clear all derived views and references on exit. Do not store file handles, load remote artwork, follow embedded links or copy metadata into a support report. No automatic uploads, sync or background account actions.

## 7. Open Questions & Decisions

Proposed defaults for Gate 1 are a manual comparison, explicit file handoff from step 2, unique destination positions for confirmed matches and one self-contained review file. A reader can stop with unresolved items. A personal review provides no live verification. No unresolved intake questions.

## 8. Gate 1 Approval

- **Approved By**: `user`
- **Approved At**: `2026-12-28T07:44:43Z`
- **Run ID**: `RUN-20261227-005`

# Technical Spec: SPEC-012 — Playlist transfer review

- **Linked PRD**: [SPEC-012](#spec-012-playlist-transfer-review)
- **Target Project**: `.`
- **Stack Profile**: Next.js App Router, React, TypeScript, CSS Modules and npm. Detection found npm install, build and lint. Explicit verification commands follow.

## 1. Architecture Overview

Mount a client review panel for the existing `import-yt-music` step paired with `youtube-music/import-library`. Keep the manual guide link and safety logic independent. Use a pure reducer for decisions, a bounded list for preview and a bundled worker for file validation and serialization. Reject stale worker results. Test the built worker from the offline inventory. Reuse the SPEC-011 worker response handling.

## 2. Interfaces, Data Models & Contracts

- Input is the version 1 prepared list from [SPEC-011](SPEC-011-local-playlist-preparation.md#2-interfaces-data-models--contracts). Validate tracks, flags, reasons and the union of track and skip positions per playlist as a dense sequence starting at one. Do not renumber or deduplicate. Retain empty playlists. Show an informative empty state if there are no reviewable tracks.
- A source key is the one-based playlist ordinal plus original position. A destination reference uses a local playlist identifier, a positive item position and optional title, artist and album. Keep display labels separate from identity. Preserve a stable destination identifier across edits and reloads. A confirmed match reserves one reference. Uncertain candidates do not reserve it.
- A review JSON file carries `kind` equal to `light-patterns-transfer-review`, `version` equal to 1, sample or personal mode, the prepared source, local destination records and one decision per prepared track, including unreviewed rows. Only Found requires one confirmed reference. Uncertain can hold multiple candidates. Other decisions have no links. Validate all references, source coverage and uniqueness before replacing state. Derive totals from rows. Never trust saved counts.
- Proposed limits are 50,000 source entries including skips, 32 MiB prepared input and 64 MiB review file. Check bytes before reading and before save. Never silently truncate or emit a file the reader cannot reopen. Explain an exceeded limit while keeping edits available. Use safe diagnostics with item positions only.
- Worker context includes this spec, the [glossary](../knowledge/GLOSSARY.md), [roadmap](../knowledge/ROADMAP.md), SPEC-011, `schemas/migration.schema.ts`, `transforms/spotify-to-yt-music.js`, the offline guide and applicable lessons. Read AGENTS.md and the installed Next.js guide before coding.

## 3. File Ownership Partitioning (Disjoint Parallel Waves)

| Wave | Task | Owned paths | Depends on |
| --- | --- | --- | --- |
| 1 | T-01 model, contract and fixtures | src/components/runner/transferReview.ts, src/components/runner/reviewSample.ts, tests/playlists/review.test.ts | None |
| 2 | T-02 local file processing | src/components/runner/review.worker.ts, src/components/runner/reviewFiles.ts, tests/playlists/reviewFiles.test.ts | T-01 |
| 2 | T-03 accessible comparison | src/components/runner/MigrationRunner.tsx, src/components/runner/TransferReview.tsx, src/components/runner/review.module.css | T-01 |
| 3 | T-04 production browser coverage | tests/pwa/transferReview.test.ts | T-02, T-03 |
| 3 | T-05 reader guidance | README.md, docs/offline-pwa.md, migrations/spotify-to-yt-music.yaml, patterns/youtube-music/import-library.md | T-02, T-03 |

## 4. Verification & Test Strategy

Run `npm ci`, `npm run validate`, `npm run lint`, `npm run build` and `npx tsc --noEmit`. Use `node --import tsx --test tests/playlists/*.test.ts` for AC-2 through AC-6 with independent synthetic expectations. Run `npm run test:pwa` for AC-1 and AC-3 through AC-9 on production output. Inspect actual JSON downloads, offline requests, accessibility and layouts. Run the existing playground, contribution, extension and distribution suites. Review the feature diff separately from SPEC-008.

## 5. Risks & Rollback Plan

False confidence is the principal risk. Always surface unresolved entries, distinctions between skips and the limits of self-reporting. Keep source backups independent. To roll back, withdraw the review panel and worker, restore the manual note-taking guidance, rebuild and verify a fresh offline sync, step 2 and the safety gate. Existing review files remain readable JSON on the reader's device.
