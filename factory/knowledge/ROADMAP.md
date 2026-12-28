# Light Patterns Roadmap (Now / Next / Later)

_Planning update 2026-12-27. Current package version **v0.1.0**. Future milestones are proposals. Numbers are provisional until intake._

The [foundational principles](../../README.md#foundational-principles) apply to every milestone.

## Shipped (for context)

| Version | Spec | Theme |
|---|---|---|
| v0.1.0 | — | Repository baseline with web catalog, service guides and migration data |
| v0.1.0 | [SPEC-001](../specs/SPEC-001-browser-companion.md) | Unpacked Chromium companion with one reviewed Cloudflare rule, one-click undo, service guides and voluntary reporting |
| v0.1.0 | [SPEC-002](../specs/SPEC-002-pattern-engine.md) | Shared pattern engine, ten reviewed sites across three providers and a local draft playground |
| v0.1.0 | [SPEC-003](../specs/SPEC-003-offline-pwa.md) | Installable PWA with offline catalog, search, playground and recovery controls |
| v0.1.0 | [SPEC-004](../specs/SPEC-004-community-contributions.md) | Private report preparation, public GitHub submissions and separate review checklists |
| v0.1.0 | [SPEC-005](../specs/SPEC-005-extension-distribution.md) | Chrome package and listing materials, Edge smoke test and Firefox assessment |
| v0.1.0 | [SPEC-006](../specs/SPEC-006-neutral-wording.md) | Offline comparisons of newsletter and promotional wording with undo and a factual counterexample |
| v0.1.0 | [SPEC-007](../specs/SPEC-007-cancellation-transparency.md) | Offline cancellation walkthroughs and a documentation-only review of the US Spotify guide |
| v0.1.0 | [SPEC-009](../specs/SPEC-009-transparent-checkout.md) | Offline checkout comparison with itemized extras and separate monthly renewals |
| v0.1.0 | [SPEC-010](../specs/SPEC-010-artificial-urgency.md) | Offline comparison of a restarting countdown and a fixed deadline, with stock and viewer claims |
| v0.1.0 | [SPEC-011](../specs/SPEC-011-local-playlist-preparation.md) | Local Spotify playlist preparation with a fictional sample, preview and downloadable JSON skip report |

## Minor Patches (In Flight / Out-of-Roadmap)

None recorded.

## Now — Make one migration usable

**Goal** — A reader can prepare a playlist transfer, account for missing tracks and decide whether to keep the old service. Stopping after a backup is a valid outcome.

The [Spotify migration](../../migrations/spotify-to-yt-music.yaml) now prepares a private track list offline and records skipped items. The [YouTube Music guide](../../patterns/youtube-music/import-library.md) explains the manual handoff. All three service guides and the migration remain untested on live accounts. The next priority is helping readers reconcile their results.

## Next — Finish and verify the route

| Proposed milestone | Reader outcome | Evidence needed to move on |
| --- | --- | --- |
| [SPEC-012](../specs/SPEC-012-playlist-transfer-review.md) · Review the transfer (draft) | Compare the prepared list manually, try a fictional destination or record observations from your own comparison. Save and reopen a private review file. | Account for every source position, including duplicates and preparation skips. Keep uncertain and missing recordings visible. No account is required. |
| SPEC-013 · Check the migration end to end | See which steps someone actually tested, where they worked and what remains uncertain. Finish without canceling, or open the separate cancellation guide after checking the backup and destination. | Walk the route with a consenting tester and record redacted, dated evidence per step and account scope. Keep untested steps labeled. A sample run cannot verify a live service. Check that skipping cancellation works and that the app never changes an account. |

**Decision after SPEC-013** — If the transfer loses entries or a tester cannot follow it, fix the first failing step before adding another service. If live testing is unavailable, publish the remaining gaps and retain the untested status. No account access or cancellation is authorized by this plan.

## Ongoing — Keep the browser companion dependable

Run this work alongside the migration milestones. A broken live rule takes priority over new coverage.

- Recheck the ten reviewed sites before an extension release and after a credible breakage report. Record the tested layout, language, region, date and undo result. Distinguish a missing banner from a failed match. Follow the [rule retirement procedure](../../docs/pattern-rules.md#retire-a-rule) when a rule breaks.
- Choose the next site from reproducible public reports. Require a reviewed fixture, equal button treatment, intact consent behavior and one-click undo in both editions. Unreviewed matches stay explanation-only.
- Keep the store edition focused on consent choices and voluntary reporting. The maintainer controls [Chrome Web Store submission](../../docs/extension-distribution.md). A PWA deployment does not update installed extensions.

## Later — Expand where readers need help

Choose one direction at the next planning review. Use voluntary [public reports](https://github.com/toaster42/Light-Patterns/issues) and walkthrough findings. Do not collect browsing history or private exports to measure demand.

| Candidate | Start when | First useful release |
| --- | --- | --- |
| Another migration route | Readers request the same destination and a tester can check it | Reuse the track list and review workflow for one destination. Document what cannot transfer. |
| More consent coverage | Reports identify a recurring unsupported banner variant | Add one narrowly reviewed variant with a regression case for a similar page that must stay unchanged. |
| A new playground lesson | Reports reveal confusion the five current activities do not explain | Compare one misleading example with a legitimate counterexample offline. Require separate review before considering live changes. |

If there is no clear demand, spend the next cycle rechecking older guides and resolving accessibility issues across the five activities. Include a hands-on screen reader walkthrough.
