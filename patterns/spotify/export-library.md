---
id: spotify/export-library
title: Export Spotify Playlists and Liked Songs
summary: Download your Spotify playlists, liked tracks, and library metadata using Spotify's official Account Data request (JSON ZIP).
execution_tier: manual
scope:
  service: spotify
  task: export
  account_types:
    - personal
  plans:
    - Free
    - Premium Individual
    - Premium Duo
    - Premium Family
  regions:
    - global
  platforms:
    - web
prerequisites:
  - Active access to the email address linked to your Spotify account
official_docs:
  - https://support.spotify.com/us/article/data-rights-and-privacy-settings/
data_details:
  formats:
    - JSON (ZIP archive)
  included:
    - Playlists (track names, artists, albums, URIs)
    - Saved tracks (Liked Songs), albums, and artists
    - Followed podcasts and shows
  omitted:
    - Downloaded offline audio files (DRM-protected)
    - Collaborative playlist edit history
    - Algorithmic mixes (Discover Weekly, Daily Mixes) unless manually saved
  attachments_handling: Cover art images are not bundled; only text metadata and URIs are exported.
  estimated_wait: Up to 5 days for Account Data (up to 30 days for Extended Streaming History)
verification:
  last_verified: 2026-12-11
  status: untested
  tested_by: ai_unverified
  what_was_tested: Drafted from official documentation; not yet verified end-to-end on a live account.
  known_limitations:
    - Download link in the confirmation email expires after 14 days.
    - ISRC codes are not included in the standard Account Data ZIP; matching relies on track title, artist, and album.
safety:
  irreversible: false
  permissions_required:
    - Spotify account login
    - Email confirmation
  warnings:
    - Keep the exported ZIP private; it contains your account email, listening history, and inferences.
---

## Steps

1. Sign in at [Spotify Account Privacy Settings](https://www.spotify.com/account/privacy/).
2. Scroll to **Download your data** and check **Account data**.
3. Click **Request data**.
4. Open the confirmation email from Spotify and click **Confirm** to start the export.
5. Wait for the follow-up email (typically 1–5 days) and download the `my_spotify_data.zip` archive.
6. Keep the original ZIP private. Extract a copy on your device and look for `Playlist1.json`. Keep `YourLibrary.json` separately if present. The playlist tool does not process that liked-songs file.

## Prepare a track list

In step 2 of the [Spotify to YouTube Music migration](/migrations/spotify-to-yt-music), choose **Try sample** or **Choose file**. Select one extracted UTF-8 playlist JSON file up to 10 MiB and 50,000 items. Preparation works locally after offline sync.

The preview keeps playlist names, track order and duplicates. Each track needs a title. Missing artists are flagged for review and albums are optional. Unsupported items and invalid titles appear in the skip report with their original positions. Review the counts, then choose **Save** to download the tracks and skip report together. Keep this JSON private and retain the ZIP for anything the preparation step left out.
