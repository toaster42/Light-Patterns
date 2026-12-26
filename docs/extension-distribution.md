# Prepare the Chrome store edition

The store edition checks cookie choices on demand, offers undo and links to voluntary reporting. Only an exact [reviewed match](pattern-rules.md) can change a page. Service shortcuts stay in the [unpacked pilot](../README.md#try-the-browser-companion) under `build/extension/`. Guides remain in the web app.

## Build from a clean checkout

Use Node.js 22.13+ and npm. Leave `PWA_ORIGIN` unset. Store builds pin the report destination to `https://light-patterns.vercel.app/#report` and reject any other origin. Record the revision and tool versions alongside the build results.

```sh
git rev-parse HEAD
node --version
npm --version
npm ci
npx playwright install chromium webkit --no-shell
npm run validate
npm run lint
npm run test:contributions
npm run test:extension
npm run test:distribution
npm run build
npx tsc --noEmit
npm run test:playground
npm run test:pwa
npm run package:extension
```

The [archive tests](../tests/distribution/archive.test.ts) inject a stale source map, extra permissions, a preview URL and other faults into temporary copies. Expect every rejection test to pass. CI also builds twice and checks both ZIPs against the first checksum. It uploads nothing.

## Verify the candidate

1. Find `build/store/light-patterns-chrome-<version>.zip` and its sibling `.zip.sha256` file. The version comes from [extension/manifest.json](../extension/manifest.json). Compare the printed digest with the file and an independent hash. For 0.1.0, run `Get-FileHash build/store/light-patterns-chrome-0.1.0.zip -Algorithm SHA256` in PowerShell or `(cd build/store && sha256sum -c light-patterns-chrome-0.1.0.zip.sha256)` on Linux. Save the digest, repeat `npm run package:extension` on the same toolchain and require the same result.
2. Inspect `build/store/extracted/`, recreated from the ZIP. Expect exactly `manifest.json`, `popup.html`, `popup.js`, `content.js` and `icons/icon-{16,32,48,128}.png`. Check the root manifest for only `activeTab` and `scripting`, with no host permissions or automatic injection.
3. With desktop Chrome and Edge installed, run `npx tsx extension/tests/distribution/smoke.ts`. This uses isolated profiles and synthetic pages. Follow the [browser evidence guide](browser-compatibility.md) to record the OS, versions, results and hash. For manual inspection, load the extracted folder in developer mode at `chrome://extensions` or [in Edge](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading). Firefox has a compatibility assessment only.

## Manual submission checklist

Hand the maintainer the verified ZIP, checksum, revision, browser evidence, [listing copy](../extension/store/listing.md), [reviewer notes](../extension/store/review.md), [128 px icon](../extension/icons/icon-128.png) and [screenshots](../extension/listing-assets/). Keep all supporting materials outside the upload. Only the maintainer submits.

- [ ] After merge, open the [public policy](https://github.com/toaster42/Light-Patterns/blob/main/docs/extension-privacy.md) and [support page](https://github.com/toaster42/Light-Patterns/issues) while signed out. Confirm the public policy matches the [local policy](extension-privacy.md). Stop if either link fails.
- [ ] Check any previous uploads in the Chrome Web Store Developer Dashboard. For an update use the existing item and a higher version. Rebuild and retest after any change.
- [ ] When ready, [create or update the item](https://developer.chrome.com/docs/webstore/publish) with **only the verified Chrome ZIP**. Enter the English listing, icon, screenshots, support and privacy links. Supply the reviewer steps and confirm the purpose, permissions and data handling against the actual package.
- [ ] Review distribution and publication settings before choosing **Submit for review**. Record the version and decision. Wait for a verified public listing before sharing an install link.

## Recovery

If verification fails, set the candidate aside with its hash and failure details. A failed build may leave an older ZIP on disk. Rebuild from a known-good revision in a fresh checkout and repeat every check.

For a published regression, the maintainer can halt new installs by unpublishing the item in the dashboard. Existing installations may still be affected. Restore the known-good code or fix the regression, then raise the manifest version above every prior upload, for example from `0.1.0` to `0.1.1`. Repeat verification, refresh the evidence and [submit the corrected update](https://developer.chrome.com/docs/webstore/update) on the same item. The pilot and web app have separate release paths.
