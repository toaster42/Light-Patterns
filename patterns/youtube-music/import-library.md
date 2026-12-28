---
id: youtube-music/import-library
title: Import Playlists and Tracks into YouTube Music
summary: Use a locally prepared track list to look up recordings and recreate playlists yourself in YouTube Music.
execution_tier: manual
scope:
  service: youtube-music
  task: import
  account_types:
    - personal
  plans:
    - Free
    - YouTube Music Premium
    - YouTube Premium
  regions:
    - global
  platforms:
    - web
prerequisites:
  - Google account with YouTube Music enabled
  - A local preview or saved Light Patterns track list
data_details:
  formats:
    - Light Patterns track list JSON v1 for manual reference
  included:
    - Playlist names and ordered track titles with artist and album when available
    - Original positions, missing-artist flags and reasons for skipped items
  omitted:
    - Original date-added timestamps
    - Audio, Spotify playlist descriptions and the separate liked-songs library
verification:
  last_verified: 2026-12-11
  status: untested
  tested_by: ai_unverified
  what_was_tested: The manual workflow has not been verified on a live account.
  known_limitations:
    - A search result may be a music video or live version instead of the recording you want.
safety:
  irreversible: false
  permissions_required:
    - Sign in directly to YouTube Music
  warnings:
    - Keep the original export. A prepared track list does not confirm that any tracks were added.
---

## Steps

1. Review step 2 of the [Spotify migration](/migrations/spotify-to-yt-music) or open your private `light-patterns-tracks.json` locally in a text editor. Use your own list rather than the fictional sample.
2. Check the `skipped` entries against the original export. Each position starts at 1 within its playlist. A track flagged `missing_artist` is still included. Check which recording you want before searching.
3. When online, open YouTube Music separately. If you want to proceed, sign in there and create a playlist with the visibility you prefer.
4. Search by title and artist, compare the album where available and add the recordings you recognize in order.
5. Compare the result with your source playlist, including duplicates. You can stop here and keep both services. Light Patterns never signs in, uploads the JSON or changes either account.

## Review your transfer

In step 3 of the migration, choose **Open prepared list** and select the JSON you saved in step 2. Enter a destination playlist label and choose **Add playlist**. Enter the item's position in that playlist, starting at 1. Add any title, artist and version details you know, then choose **Add recording**.

- Select a source track and one matching destination recording, then choose **Confirm found**. Each duplicate needs a separate destination position. Use **Reset decision** to release a match.
- If several recordings look plausible, select them and choose **Mark uncertain**. Choose **Mark missing** if you checked and couldn't find the track.
- Choose **Skip intentionally** for a track you decided to leave out. Preparation skips from step 2 stay visible with their original reasons.

Choose **Save review** before leaving. Keep the file private. **Resume review** restores your decisions from that file. **Clear review** discards the working copy and leaves downloads alone. Review counts reflect your observations. They do not verify the transfer or unlock cancellation.
