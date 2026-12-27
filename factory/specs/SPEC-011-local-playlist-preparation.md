# SPEC-011: Local playlist preparation

- **Status**: `shipped`
- **Target Project**: `.`
- **Owner / Requester**: Light Patterns maintainer
- **Created**: 2026-12-27
- **Track**: feature

## 1. Problem Statement

The Spotify migration describes a local converter. The runner displays a script path and offers a manual completion button. A reader cannot use the converter there or tell what it would discard. Give readers a private way to prepare an inspectable track list while preserving their original export.

## 2. Target Users & Context

People leaving Spotify who have an extracted playlist file, including those using an offline PWA. Readers without an export can try a synthetic example without signing in. A useful stopping point is a local backup and a clear account of what was prepared.

## 3. Scope

### In Scope

Add preparation to the existing conversion step on `/migrations/spotify-to-yt-music`. Explain the input, local processing and sensitivity of the saved result before file selection. Offer a clearly labeled fictional example and a direct file picker. The example is optional. Accept one extracted UTF-8 JSON file matching the supported `Playlist1.json` structure. Validate content independently of name or MIME type.

Show a summary and a navigable preview grouped by playlist in source order. Retain repeated tracks, repeated playlist names and empty playlists. Show counts, warnings and skipped positions with reasons. Keep long previews bounded with accessible paging. Support explicit download, replacement and clear. Preserve the manual checklist, separate safety confirmations and optional cancellation. A preview or download never marks a step done.

### Domain scenarios and design decisions

For a playlist of 100 items, show “98 tracks ready · 2 skipped” and list each skipped position and reason before offering **Save 98 tracks with skip report**. Save a single JSON file only on explicit request. Keep the original playlist order and item positions so a reader can trace every omission. A record of a skip contains no raw source item.

Include every track with a nonblank string title after trimming. Flag a missing, blank or non-string artist for later review. A missing album needs no warning. Review flags count within included tracks. Skip unsupported items and missing or invalid titles with separate reasons.

Reject an invalid root, a malformed playlist or missing items array as a file-level error with location where possible. Do not pass off malformed data as an empty library. Within a valid items array, explain skipped entries by position. Preserve empty playlist names with a visible fallback using the playlist number. Distinguish an empty library from a file containing only unsupported items. Neither produces a download.

Proposed first-release limits are 10 MiB (10,485,760 bytes) per input and 50,000 total items. Accept the boundary, reject one over and give actionable guidance. Readers should keep the original export. A new selection or sample clears any prior result immediately. Cancelling the picker before selecting a file leaves the current preview alone. See the [glossary](../knowledge/GLOSSARY.md).

### Public Docs & Project Page Impact

Update `README.md`, `docs/offline-pwa.md`, `migrations/spotify-to-yt-music.yaml`, `patterns/spotify/export-library.md` and `patterns/youtube-music/import-library.md`. Explain extraction, supported fields, limitations, download privacy and the manual handoff. Separate export contents from what this tool prepares. Make the sample and controls discoverable on the existing migration page through the runner. Preserve all untested statuses. No new route or CLI is required.

### Roadmap Alignment Check

- **Roadmap File**: `factory/knowledge/ROADMAP.md`
- **Matches Existing Roadmap Item?** Yes, prepare Spotify playlists locally.
- **Classification**: `roadmap_feature`
- **Roadmap Spec Number Adjustment**: None. Keep SPEC-012 and SPEC-013 provisional.

### Non-Goals (Explicitly Out of Scope)

No ZIP extraction, multi-file merge, liked songs from `YourLibrary.json`, audio, account access, OAuth, uploads, matching, destination writes, resumable reports or subscription changes. Defer reconciliation to SPEC-012 and live verification to SPEC-013. No extension, CI or SPEC-008 changes.

## 4. Functional Requirements & User Stories

1. I can try a fictional export before trusting the tool with my own data.
2. I can account for each playlist entry and decide whether to save the result.
3. I can clear the session or stop after making a backup without affecting my accounts.

## 5. Acceptance Criteria (Testable)

- **AC-1**: Open the migration and find the privacy notice, sample and picker before processing. Complete the sample without a real file. Distinguish sample data in preview and download name. Verify no checklist item or cancellation confirmation changes.
- **AC-2**: Preserve order, duplicates and one-based source positions across same-named playlists. Check a title-only track is retained with a missing-artist flag in both preview and download. Verify an absent album alone causes no flag. Test whitespace, missing and non-string values. Never coerce a malformed title into a track.
- **AC-3**: Use 100 items including one unsupported item, one blank title and one titled track without an artist. Before saving, show 98 included, two skips with distinct positions and reasons, and one included track needing review. Verify no automatic download. One explicit save produces one JSON file with the same 98 tracks, flag and two skip records. Assert every position occurs exactly once, unrelated private fields are absent and a fully usable playlist has an empty skip list.
- **AC-4**: Test invalid JSON, invalid UTF-8, ZIP, a liked-songs file, wrong structure, missing items, empty playlists, no usable tracks and both size boundaries. Malformed or over-limit files produce no download. Reject excess bytes before reading. A valid retry succeeds.
- **AC-5**: Replace an in-flight conversion, retry the same file, cancel the picker, clear during processing and leave then return. No stale result, file selection or active download URL survives replacement, clear or navigation. Explain that a saved file remains under the reader's control.
- **AC-6**: Sync only the homepage, disconnect and open the migration cold in Chromium and WebKit. Run the sample and a synthetic local file through download. Assert no outbound transfer, no user data in browser storage, URLs, logs or report drafts, and no private content restored after reload. Test injected markup as inert text.
- **AC-7**: Verify keyboard use, named controls, announced progress and errors, readable counts and accessible paging at 320 px, desktop and 200% zoom. Clear remains usable during processing. A worker failure gives a recoverable error.
- **AC-8**: Follow the README, offline instructions, migration and both guides against production output. Confirm no claim of importing, transferring liked songs, verifying a live service or automatically canceling. Validate catalog links, safety gate behavior and existing suites. Exclude local SPEC-008 work from delivery.

## 6. Security, Privacy & Operational Requirements

Use a dedicated bundled worker for reading, parsing and converting. Bind only the known migration step and script reference to a static implementation. Never execute paths from catalog content or user data. Keep file data in memory and exclude it from network traffic, caches, analytics, reports and error traces. Only an explicit download writes a result. Revoke temporary URLs and terminate obsolete workers. Use synthetic fixtures exclusively.

## 7. Open Questions & Decisions

- **Operator decision** — Show skipped items and reasons before allowing an explicit download of usable tracks with the skip report in the same JSON file.
- **Operator decision** — Include tracks with a nonblank title. Flag missing artists for review. Album is optional.
- No open questions.

## 8. Gate 1 Approval

- **Approved By**: `user`
- **Approved At**: `2026-12-27T21:34:23Z`
- **Run ID**: `RUN-20261227-004`

# Technical Spec: SPEC-011 — Local playlist preparation

- **Linked PRD**: [SPEC-011](#spec-011-local-playlist-preparation)
- **Target Project**: `.`
- **Stack Profile**: Next.js App Router, React, TypeScript, existing JavaScript converter and npm. Detection returned npm install, npm run build and npm run lint. Explicit checks follow.

## 1. Architecture Overview

Extend the existing client runner at the known transform step. Preserve the catalog schema and the offline inventory of built static JS. Prove cold worker loading in production. Treat unrecognized transforms as descriptive only. Load the sample through the same processing path as a file.

## 2. Interfaces, Data Models & Contracts

Use the input shape in `transforms/spotify-to-yt-music.js`. The root contains a playlists array. Each playlist contains a name and an items array. Inspect item.track.trackName, artistName and albumName. Trim strings and ignore unrelated fields. Avoid coercing arbitrary values into titles.

Use explicit idle, processing, preview, empty and error states. Correlate each response to the active request. Return only allowlisted metadata and structured diagnostics. Keep source positions stable and one-based in the UI and file.

Proposed JSON contract for version 1 uses a root `version` and ordered `playlists`. Each playlist has `name`, `tracks` and `skipped`. Each track has `position`, `title`, `artist`, `album` and `flags`. Use empty strings for unavailable artist or album and include `missing_artist` in flags when appropriate. Each skip has only `position` and `reason` (`unsupported_item` or `invalid_title`). Positions refer to the original items array within each playlist. Derive preview counts from these same arrays. Verify against an independent expected JSON fixture.

Read AGENTS.md and the installed Next.js guide before coding. Supply this spec, the glossary, roadmap, migration schema, current transform, [offline PWA guide](../../docs/offline-pwa.md) and applicable lessons to workers. Preserve unrelated local changes.

## 3. File Ownership Partitioning (Disjoint Parallel Waves)

| Wave | Task | Owned paths | Depends on |
| --- | --- | --- | --- |
| 1 | T-01 conversion and fixtures | transforms/spotify-to-yt-music.js, tests/playlists/, src/components/runner/playlistSample.ts | None |
| 2 | T-02 worker and accessible preview | src/components/runner/MigrationRunner.tsx, src/components/runner/PlaylistPreparation.tsx, src/components/runner/playlist.worker.ts, src/components/runner/playlist.module.css | T-01 |
| 2 | T-03 production browser coverage | tests/pwa/catalog.test.ts, tests/pwa/playlists.test.ts | T-01 |
| 3 | T-04 catalog and public guidance | README.md, docs/offline-pwa.md, migrations/spotify-to-yt-music.yaml, patterns/spotify/export-library.md, patterns/youtube-music/import-library.md | T-02, T-03 |

## 4. Verification & Test Strategy

- AC-1 through AC-5. Run `node --import tsx --test tests/playlists/*.test.ts` with independent fixtures and compare actual downloads with expected JSON. Exercise races, limits and failures in the browser.
- AC-5 through AC-7. Run `npm run test:pwa` on a production build. Check cold offline worker loading, privacy, cancellation, focus, screen widths and zoom.
- AC-8. Run `npm ci`, `npm run validate`, `npm run lint`, `npm run build` and `npx tsc --noEmit` before browser verification. Run playground, contributions, extension and distribution suites and walk the published instructions locally.

### Integration notes

The production offline tests required a change in `src/app/sw.ts` to preserve the requested worker URL when serving cached scripts. All new browser scenarios live in `tests/pwa/playlists.test.ts`. The existing catalog suite stayed unchanged.

## 5. Risks & Rollback Plan

Silent omissions and stale previews could lead readers to rely on incomplete backups. Require explicit counts, stable positions and clear error states. If the feature must be withdrawn, remove the controls and worker, describe preparation as unavailable, rebuild and verify offline refresh and unchanged safety gates. Existing downloads stay with the reader.
