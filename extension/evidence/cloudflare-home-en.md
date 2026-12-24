# Cloudflare cookie choices

Reviewed by Codex on 2026-12-24, US, English, https://www.cloudflare.com/ in a clean Chromium profile. The OneTrust group shows a white Reject All button and an orange Accept Cookies button. The separate Your Privacy Choices control is outside the pair.

![Original banner with unequal fills](before.png)

![Both choices have the same teal fill and width](after.png)

The popup action changed both fills to #075952 and kept the two choices on one row at 1280 CSS pixels. Undo removed the markers and restored the site's white and orange fills. No consent button was clicked. Reproduce with `npx tsx extension/tests/live.ts` after building.
