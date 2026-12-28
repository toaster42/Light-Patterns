# Using Light Patterns offline

## First visit and installation

Open the homepage while online. Wait for **Ready offline** and a **Last synced** time. The browser saves the whole public catalog, search index, app assets and playground, including pages you haven't opened. You can use a regular tab or install the app.

- In Chrome or Edge, choose **Install app**, or use the browser's install icon or menu. The browser decides when it can offer installation.
- On an iPhone or iPad, use Safari's **Share → Add to Home Screen**. Enable **Open as Web App** if shown and tap **Add**. Launch the icon while online and wait for **Ready offline** there too. A standalone app may have separate storage.
- If the browser cannot save offline data, keep using the catalog online. Installation is optional.

Search runs locally. Try “Spotify cancellation”, “library export” or “YouTube Music migration”. Use the down arrow to focus a result, Enter to open it and Escape in the search box to clear the query. If search is unavailable, browse the links below it.

After **Ready offline**, disconnect and open the playground from the homepage. Select **Neutral wording** to try all three samples, even if you never opened the playground online. **Show neutral wording** and **Undo** work offline for the newsletter and promotion. Choosing a sample resets its labels.

Select **Cancellation** to [compare both paths](pattern-rules.md#compare-cancellation-paths) offline. **Reset** returns to the current plan overview. Switching versions starts the new path at its overview. Leaving the activity clears the simulated outcome.

Open **Checkout** to [compare the cart totals](pattern-rules.md#compare-checkout-defaults) offline. Clear **Support membership** in **Preselected extras** and watch today's total drop from $55 to $50. In **Explicit opt-in**, select the membership to bring the total from $40 to $45. **Reset** restores the current version's defaults. Leaving Checkout clears the cart selections.

Choose **Urgency** to [test two deadlines](pattern-rules.md#test-two-deadlines) offline. **Advance time** moves both offers forward five minutes. **Simulate refresh** restarts only the misleading countdown without reloading the page. **Reset** or leaving and returning to Urgency restores both offers to noon.

Return to **Cookie choices** to resume your draft. A browser reload resets all five activities and clears unsaved edits. Export any draft you want to keep before reloading.

## Prepare playlists offline

After **Ready offline**, disconnect and open the Spotify to YouTube Music migration from the catalog. In step 2, choose **Try sample**. Expect four tracks ready, two skipped and one flagged for review. **Next playlist** shows the second playlist. **Save 4 tracks with skip report** downloads `light-patterns-sample.json`.

For your own export, keep the ZIP and extract it on your device. Select **Choose file** and pick one UTF-8 `Playlist1.json` file up to 10 MiB and 50,000 items across all playlists. ZIP files and the separate liked-songs library are unsupported.

Check the skip report before saving. For example, **Save 98 tracks with skip report** saves one `light-patterns-tracks.json` containing 98 tracks and the skipped positions and reasons. A missing artist flags an included track. If no tracks qualify, choose another file.

Preparation runs in memory. **Clear**, replacing the selection, leaving the page or reloading it discards the preview. Keep downloaded files private. Clearing the preview leaves them on your device. Recreating the playlists manually in YouTube Music requires a connection.

## Review a transfer offline

In step 3, choose **Try example** to compare eight fictional source items without an account. Select the studio recording of Southbound at A · 1 and choose **Confirm found**. Select source item 4, the second copy. It needs its own match. Select A · 2, a live recording, and choose **Mark uncertain** if you need to check the version.

For your own review, choose **Open prepared list** and select the step 2 JSON (up to 32 MiB). Enter the [destination details](../patterns/youtube-music/import-library.md#review-your-transfer) yourself. Apply each decision before switching items. **Needs attention** shows unreviewed, uncertain and missing tracks.

Choose **Save review** even if you have work left. Check that the download finished before leaving. Choose **Clear review**, then **Resume review** and open `light-patterns-review.json` or `light-patterns-example-review.json` (up to 64 MiB). The file includes your source, destination entries and decisions. You don't need to reopen step 2.

Unsaved work is lost when you clear the review, leave or reload. Downloads stay on your device. Keep the readable JSON private and out of public contribution reports.

## Prepare a report offline

After sync, choose **Prepare a report** in the catalog or playground. Preview your observations locally. Remove personal data, account links and tokens. Copy the text before closing the tab or applying an update. If clipboard access fails, use your device's copy command on the selected preview.

Reports are held in memory. A catalog update from another tab waits until you close the dialog before refreshing this page. Nothing is queued or sent when you reconnect. Search existing issues online and submit through the public GitHub form yourself. Follow the issue for review decisions and edit it to correct mistakes. The [contribution guide](../CONTRIBUTING.md) explains the evidence needed for consent rules and guide corrections.

## Storage, updates and recovery

**Last synced** tells you when your browser saved the catalog. Each guide's review date and verification status describe the instructions themselves. A fresh download can still contain an untested guide. External websites, sign-in and account changes require internet access.

Search text, checklist selections and imported draft files stay out of the offline cache. Checklists and draft edits last only in their tab. Export a draft before closing or reloading that tab. The app downloads public files from its own origin. It does not save third-party pages or add private query URLs to the snapshot.

- Choose **Check for updates** online. When a complete replacement is available, **Reload to update** refreshes open catalog homepages. Existing checklist and playground tabs keep their work. Reload those tabs yourself when ready.
- If sync fails, reconnect, check available storage and choose **Retry**. An interrupted download cannot replace a complete copy. If the browser evicts saved files, reopen online to restore the catalog.
- **Clear offline data** removes this app's offline caches and registration. Select **Save offline** to opt in again. Clearing browser site data separately also removes your preference.

## Reproduce the production checks

From a clean checkout with Node.js 22.13+ and npm, run

```sh
npm ci
npx playwright install --with-deps chromium webkit --no-shell
npm run validate
npm run lint
npm run build
npx tsc --noEmit
npm run test:extension
npm run test:contributions
npm run test:playground
npm run test:pwa
```

The npm build runs Next.js, Pagefind and the offline inventory and worker generator. Use `npm start` to test the result at [localhost](http://localhost:3000). Development mode skips sync. Use separate browser profiles or ports for development and production tests to avoid an old worker on the same origin.

The browser suite starts its own production server. It exercises cold offline navigation, local search and drafts, storage errors and staged replacement on an isolated test origin. Review light and dark captures at 360 and 1280 pixels under `build/screens/`. WebKit automation does not verify installation on a physical iPhone or iPad. Check the installed icon, standalone launch, offline relaunch, visible keyboard focus and spoken status updates on target devices before claiming device coverage.

## Preview, promotion and rollback

1. Check project history before deploying. Vercel can send a project's first deployment to production. For a new project, use an isolated QA project with no public production domain. For an existing project, link it and run `vercel deploy --target=preview` from the candidate checkout. Use the authenticated preview URL if deployment protection is enabled. Never retry with `--prod` before Gate 2.
2. On HTTPS check `/manifest.webmanifest`, all declared icons, root worker scope, and refresh headers on `/sw.js` and `/offline-inventory.json`. In a fresh profile open only the homepage, wait for **Ready offline**, disconnect, close the tab, reopen, search and reload a guide directly. Check the playground too.
3. Build the unpacked companion for this preview. Set `NODE_ENV=production` and `PWA_ORIGIN` to the exact HTTPS origin without a trailing slash, then run `npm run build:extension`. Load `build/extension` in Chromium and check the Spotify and YouTube Music links against that origin. Keep preview builds out of releases.
4. After explicit Gate 2 approval, record the current production deployment URL, if any. For a preview in that same project, run `vercel promote <preview-url>`. For a separate QA project, link the intended production project and deploy the same approved revision with `vercel deploy --prod`. Check the production domain in a fresh profile and an existing profile. Repeat the HTTPS and offline tests. Rebuild the companion with the production origin, inspect generated links for localhost and preview origins, and verify the production guide links before distribution.
5. If verification fails, use `vercel rollback <previous-production-url>` for a known-good prior release and repeat the checks. On first launch without a prior deployment, pause distribution and fix forward. Returning readers can use **Check for updates** and **Reload to update** once the good version is available. Readers who remain offline retain their last completed snapshot.
