# Store edition browser evidence

## Executed on Windows, 2026-12-25

Windows build 10.0.26300. Both browsers loaded the same extracted `light-patterns-chrome-0.1.0.zip` with SHA-256 `84ad6b6104c69e8165ce68f58dfa68545d9cb69b47bca838086a8091d82f3797`.

| Installed desktop browser | Load and toolbar | Reviewed match and Undo | Matching fills, ambiguous label, unreviewed, restricted | Focus and 200% zoom | Report links |
| --- | --- | --- | --- | --- | --- |
| Google Chrome 159.0.8154.113 | Pass | Pass | Pass | Pass | Pass |
| Microsoft Edge 159.0.4402.78 | Pass | Pass | Pass | Pass | Pass |

Run from the repository root after `npm ci` with both branded browsers installed.

```sh
npm run package:extension
npx tsx extension/tests/distribution/smoke.ts
```

Compare the printed digest with the record above. Repeat the tests and record new evidence for any changed ZIP. The [smoke test](../extension/tests/distribution/smoke.ts) launches separate temporary persistent profiles using the Chrome and Edge channels. DevTools loads `build/store/extracted` unpacked and triggers the installed toolbar action on the foreground tab. This covers local installation and activation only. The [Chromium provider suite](../extension/tests/engine.test.ts) runs separately through `npm run test:extension`.

- The harness intercepts HTTP(S) requests and serves a [synthetic sample](../extension/tests/distribution/fixture.ts) under the reviewed English Cloudflare home URL. Both buttons become teal only after activation. Keyboard focus follows the original order with visible outlines. At browser zoom 200%, both labels fit and the group stays in the viewport. Undo restores the original markup. The same nodes, handlers and labels survive with zero consent events.
- Equal fills and a conflicting accessible name leave controls unchanged. On a Spotify URL with a private query and fragment the provider is recognized without styling or guide shortcuts. The pilot failed that last assertion as expected. Each browser's internal version page returns “Page unavailable”.
- No additional HTTP(S) requests were observed during inspection, restyling or undo. Each explicit link opened only its fixed target in a separate tab with no opener or Referer header, private query or fragment from the source page. The destinations were `https://light-patterns.vercel.app/#report` and `https://github.com/toaster42/Light-Patterns/issues/new`. Neither site received a live request.
- Append `--capture` to regenerate [choices](../extension/listing-assets/choices.png) and [undo](../extension/listing-assets/undo.png). Each 1280 × 800 Chrome capture includes the actual toolbar popup captured at native size and placed over the sample page because tab screenshots exclude browser UI. Both images were visually checked for legible text, complete buttons and the correct before/after Undo state.

## Firefox desktop assessment

Documentation review only. All linked Mozilla references and compatibility data were accessed 2026-12-25. No Firefox build, runtime test, signing or submission took place.

| Store package surface | Findings and work for a Firefox port |
| --- | --- |
| `manifest_version: 3`, `name`, `version`, `description`, `icons` | Firefox documents these [manifest keys](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json). Retain the local PNGs and validate the version and icon rendering. |
| `action.default_popup`, `default_title`, `default_icon` | [MV3 action](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/action) supports these fields. Keep the bundled HTML and external local script. Test popup sizing, close/reopen behavior and both ordinary noreferrer links. |
| `permissions` with `activeTab` and `scripting` | [Temporary access](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/permissions) and scripting allow user-initiated injection. Preserve the absence of host grants. Test revoked access and Mozilla-restricted pages. |
| `chrome.tabs.query({active:true,currentWindow:true})` | [tabs.query](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/tabs/query) supports the filter. Verify the tab ID and HTTPS URL are available after activation. Use the native promise-based `browser` namespace in the Firefox build and check [namespace differences](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Chrome_incompatibilities). |
| `chrome.scripting.executeScript` with `target.tabId`, `files` or `func` | [Injection results](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/scripting/executeScript) contain per-frame results. Check rejection, missing results and each frame's `error` before reporting success, including on Undo. Verify the bundled script returns its state in the top frame. |
| `frame.documentId`, `target.documentIds`, `window.lightPatterns` | [MDN compatibility data](https://github.com/mdn/browser-compat-data/blob/main/webextensions/api/scripting.json) lists Firefox 102 for basic injection and **153** for both document ID features. Preserve [document targeting](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/scripting/InjectionTarget) so Undo cannot affect a new page. [Content scripts](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Content_scripts) share extension scope per frame. Verify the window property survives reinjection, stylesheet removal works, and navigation, pagehide and DOM changes clear state. |
| Packaging, declarations and signing | Add [Gecko settings](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings) in a separate manifest with a stable ID and minimum version 153. Review [data collection declarations](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/) including external handoffs before declaring `required: ["none"]`. Build a separate ZIP with the manifest at its root and follow [Mozilla signing](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/) for any future release. |
| Test dependencies | The Chromium Playwright channels, DevTools extension loading, toolbar triggering, target attachment, popup capture and test-only `chrome.tabs.setZoom` are browser-specific. Replace them with [web-ext lint and run](https://extensionworkshop.com/documentation/develop/getting-started-with-web-ext/) and manual toolbar, zoom and keyboard tests in a fresh Firefox profile. Reuse the synthetic cases with local interception. |

Next, prototype the reviewed match and document-bound Undo on Firefox 153 or later, including a navigation between activation and Undo. Require that isolation check before broadening the test matrix or claiming compatibility.
