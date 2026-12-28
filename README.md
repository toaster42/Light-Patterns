# Light Patterns

**Bringing balance to the ’Net since 2026.**

Light Patterns is a crowdsourced catalog of practical methods for moving away from an online service. It helps people **export their account information, cancel subscriptions, and import the useful parts of that data into a different service**. AI can help discover and test methods; anyone can use them, with or without AI.

When someone finds a reliable method, others should be able to find it, reuse it, and improve it instead of starting from scratch. Sharing what works reduces duplicated effort and unnecessary AI compute.

## Foundational principles

The [browser companion](factory/knowledge/ROADMAP.md) brings Light Patterns to the page where you make a choice. These principles guide both the extension and the catalog.

1. **Restore agency.** Give competing choices equal visual weight. Make it as easy to decline as to accept.
2. **Preserve functionality.** Keep the site's controls and consequences intact. Never silently accept, reject, purchase, or cancel on someone's behalf.
3. **Be transparent.** Explain what changed and why. Let people switch back to the original page in one step.
4. **Respect privacy.** Match patterns locally. Never collect browsing history or send page contents to a server.
5. **Fail gracefully.** If a page changes or a match is uncertain, leave the original interface intact.
6. **Share discoveries.** Make it easy to report a new pattern or a broken rule. Let contributors review exactly what they share before submitting it.

## Save the catalog offline

Open the homepage in a secure browser and wait for **Ready offline** before disconnecting. Even guides you have never opened, catalog search and the pattern playground work offline. Account changes and external sites still need internet access. **Last synced** shows when your browser saved this copy. Check each guide's review date and status separately.

Choose **Install app** for installation options or continue in your browser. On iPhone or iPad, open Safari and choose **Share → Add to Home Screen**. After installing, open the standalone app online once and check its own offline status.

To try the production app locally with Node.js 22.13+ and npm, run

```sh
npm ci
npm run build
npm start
```

Visit [the local catalog](http://localhost:3000). Development mode skips offline sync. The [offline PWA guide](docs/offline-pwa.md) covers updates, storage, troubleshooting, production tests, Vercel deployment and rollback.

## Prepare Spotify playlists locally

Open the [Spotify to YouTube Music migration](https://light-patterns.vercel.app/migrations/spotify-to-yt-music) and choose **Try sample** in step 2. You can try the fictional playlists without an account. After [offline sync](docs/offline-pwa.md#prepare-playlists-offline), preparation works without a connection.

For your own playlists, keep the original Spotify ZIP, extract it locally and choose one `Playlist1.json` file. Review the tracks and skips before saving a private JSON copy. Nothing is uploaded. The tool reads playlist metadata only. Liked songs from `YourLibrary.json` and audio are outside its scope.

You can stop after saving. To continue, recreate playlists manually in YouTube Music. In step 3, **Review transfer** lets you compare each recording and track missing or uncertain copies. Choose **Try example** to practice without an account or **Open prepared list** to use your step 2 JSON.

Choose **Save review** before leaving. You can [resume offline](docs/offline-pwa.md#review-a-transfer-offline) from this private file alone. Light Patterns records your decisions and makes no account changes. The end-to-end migration remains untested.

## Try the browser companion

The **unpacked pilot** for desktop Chromium includes service guide shortcuts. The **Chrome store edition** focuses on comparing cookie choices, undo and voluntary reporting. Guides remain available in the web app. The [distribution guide](docs/extension-distribution.md) covers `npm run package:extension`, [browser tests](docs/browser-compatibility.md), [privacy](docs/extension-privacy.md) and manual submission. Preparing a ZIP does not publish the extension.

To try the pilot, run these commands from the repository root with Node.js 22.13+ and npm.

```sh
npm ci
npx playwright install chromium --no-shell
npm run build:extension
npm run dev
```

The build validates the rule catalog, fixtures and review records. The web app serves the guide links at `http://localhost:3000` by default. For a hosted build, set `PWA_ORIGIN` to the app's HTTPS origin without a trailing slash and `NODE_ENV` to `production` before building.

1. Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select **build/extension**. Pin Light Patterns for easy access.
2. Visit the [Cloudflare homepage](https://www.cloudflare.com/) in a fresh profile. If the English cookie banner shows **Reject All** and **Accept Cookies**, click Light Patterns. Both original buttons should now have equal visual weight. No consent is submitted.
3. Click **Undo changes** in the popup to restore the original styles. You can reopen the popup to undo later. Reloading also clears the change.
4. On `www.spotify.com`, `accounts.spotify.com`, `open.spotify.com` or `music.youtube.com`, click the extension for relevant catalog guides. Check each guide's verification status before relying on it.

The extension uses **activeTab** and **scripting** to inspect the top-level page only when invoked. It stores no browsing history. It recognizes OneTrust, Cookiebot and CookieYes. Unreviewed variants receive an explanation and a reporting option. Styling requires an exact reviewed page, language and control pair. Already matching fills, embedded banners and ambiguous controls stay unchanged.

**Prepare a report** opens the catalog without sending details of the current tab. You can also open a blank GitHub issue directly from the popup.

## Pattern playground

Open the [pattern playground](https://light-patterns.vercel.app/playground) or [run it locally](http://localhost:3000/playground). All five activities use synthetic examples.

- **Cookie choices** opens by default. Select one of ten [reviewed examples](extension/rules/live.json), compare filled and outlined choices, simulate already balanced buttons, or edit the labels and export a draft. Importing JSON never authorizes live changes.
- **Neutral wording** lets you compare a newsletter or promotion with a version that removes guilt from the choice. Select **Show neutral wording** to see both sets of labels, then **Undo** to restore the originals. Try [the worked example](docs/pattern-rules.md#compare-wording). Neither extension rewrites live prompts.
- **Cancellation** lets you [walk through two paths](docs/pattern-rules.md#compare-cancellation-paths) to stop a fictional renewal. **Buried** adds a step asking you to stay. **Clear** gives keeping and canceling equal prominence. Both include a final review. No real subscription changes.
- **Checkout** lets you [compare two versions of one cart](docs/pattern-rules.md#compare-checkout-defaults). With **Preselected extras**, $40 headphones cost $55 today plus $5 a month starting next month. **Explicit opt-in** starts at $40 with no recurring charge. No order or payment is made.
- **Urgency** lets you [test two deadlines](docs/pattern-rules.md#test-two-deadlines). Choose **Advance time**, **Simulate refresh**, then **Advance time** again. At 12:10 the fixed offer expires while the misleading countdown still shows five minutes.

See the [rule guide](docs/pattern-rules.md) to contribute. Run `npm run test:extension` for offline fixtures and `npm run build` followed by `npm run test:playground` for playground tests. For offline browser tests, install WebKit with `npx playwright install webkit` and run `npm run test:pwa` after the build. Separately, `npm run verify:live` visits the reviewed sites and saves fresh button crops and undo results under `build/live/` without making consent choices.

## What belongs here

A *pattern* is a reusable, documented method for a specific service or migration. It might be a manual walkthrough, an official export/import workflow, an API-based approach, or a script. Patterns can cover a single step or a complete migration:

| Task | What a pattern can explain |
| --- | --- |
| **Export** | Where to request or download account data, which formats are available, what is included or omitted, and how long an export takes. |
| **Cancel** | Where to cancel, whether to cancel a subscription or delete an account, how to confirm the action, and when access or billing ends. |
| **Import** | How to move useful data to another service, which fields map, and what must be converted, checked manually, or left behind. |

An export is not always a backup of everything: attachments, history, or relationships may be missing. A subscription cancellation is not necessarily account deletion. Patterns should make these distinctions and any limitations clear.

## Use a pattern

The web app includes a catalog with Spotify and YouTube Music guides. Some guides are untested.

1. Search for the source service and, if relevant, the destination service and task (export, cancel, or import).
2. Check when the method was last verified, whether it applies to your account type or region, and what is known to be unsupported.
3. Follow the steps and verify the result. Keep a local copy of the export and check that important data arrived before deleting anything or relying on the new service.
4. If a pattern is outdated or you discover a better approach, report it or update the existing pattern rather than creating a duplicate.

## Contribute a pattern

Choose [Prepare a report](https://light-patterns.vercel.app/#report) for a consent banner, guide or migration. You can prepare a report offline after the first sync. Review the text locally and remove account details, private links and credentials. Copy it, open the appropriate public GitHub form when online, paste and submit it yourself. The playground includes a rule draft only if you select **Include current draft**.

Follow the issue and linked pull requests for decisions and release evidence. Edit your issue to correct a mistake. Closing an issue can mean it was a duplicate. See the [contribution guide](CONTRIBUTING.md) for examples and separate review checklists for consent rules and catalog entries.

Start by searching the [issues](https://github.com/toaster42/Light-Patterns/issues) and repository for the same service, task, and destination. If a pattern exists, improve or verify it; if not, open an issue or submit a pull request. AI-assisted discoveries are welcome, but distinguish what was actually tested from what is only suggested. A manual method is just as valuable as an automated one.

A useful contribution includes:

- **Scope:** source service, destination service (if applicable), task, and relevant account type, plan, region, or platform.
- **Method:** step-by-step instructions or a script, with prerequisites, dependencies, and official documentation links where available.
- **Data details:** formats, field mappings, omissions, and how to handle attachments or unsupported data.
- **Verification:** date checked, what was tested, expected results, and known limitations. Mark untested steps clearly.
- **Cancellation details:** whether this cancels a subscription or deletes an account, how to confirm it, and any access or billing consequences you could verify.
- **Safety:** permissions required, irreversible actions, and warnings about loss of data or access.

Use synthetic or redacted examples. **Never share passwords, API keys, access tokens, session cookies, personal account data, or private exports.** Do not publish data that belongs to another person. Prefer official tools and documented APIs; do not bypass access controls or encourage violations of a service’s terms. It is also useful to document when a service does not offer an export or import, rather than presenting an unverified workaround as a solution.

## Why a shared catalog?

- **Reuse over rediscovery:** one searchable method can save many people from repeating the same investigation.
- **Less wasted compute:** shared results reduce redundant AI prompts, browsing, and experimentation.
- **Human and AI accessibility:** plain-language instructions and clear verification notes make patterns usable by people and by tools that help automate them.
- **Collective maintenance:** when services change, contributors can flag and update the affected pattern for everyone.

## License

This project is licensed under the [Apache License 2.0](LICENSE).
