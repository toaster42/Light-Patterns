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
6. Unzip the archive locally and verify that `Playlist1.json` and `YourLibrary.json` are present and non-empty.
