# Authoring a consent rule

Start the app with `npm run dev` and open [the playground](http://localhost:3000/playground). Pick a provider, load a reviewed example, then edit the exact page, language and labels. Try both presets and the matching-fills checkbox. The playground renders local simulations and sends no requests to the entered host.

## Compare wording

In the playground, choose **Neutral wording** and **Weekly newsletter**. Select **Show neutral wording**. “Send me weekly tips” becomes “Subscribe to weekly tips”, keeping the frequency clear. “No, I prefer to stay uninformed” becomes “No thanks”, so declining no longer implies a motive. Compare the originals below the prompt or choose **Undo** to restore them.

Try **Factual consequence** next. “Continue without 10% off” describes a real cost difference, so the playground leaves it alone. The sample buttons are inactive. These examples cannot become consent rules or change a live site. Return to **Cookie choices** to resume your draft.

## Compare cancellation paths

Choose **Cancellation** in the playground. Try either version first.

- **Buried** takes three steps. Find **Cancel subscription** below **Keep subscription**, choose **Continue cancellation** to pass the offer, then review the terms and select **Confirm simulated cancellation**.
- **Clear** takes two steps. **Cancel subscription** has the same prominence as **Keep subscription** and leads straight to the same review. Check when paid access ends before confirming.

The counts describe the direct path from the overview through confirmation. Switching versions, scrolling, **Back** and **Reset** do not count. Try **Back** to reconsider or **Keep subscription** to see the renewal outcome. **Reset** restarts the selected version.

The exercise uses a fictional plan. The separate [Spotify cancellation guide](../patterns/spotify/cancel-subscription.md) is based on public documentation and remains **untested** on a live account.

## Compare checkout defaults

Choose **Checkout**. The fictional headphones cost $40.00 in both versions. **Preselected extras** starts with every box checked. Clear **Support membership** to see what the three one-time extras add. Then switch to **Explicit opt-in** and select only the membership.

| Extras selected | Due today | Above advertised price | Monthly starting next month |
| --- | ---: | ---: | ---: |
| All four | $55.00 | $15.00 | $5.00 |
| Warranty ($6.00), shipping insurance ($2.50) and donation ($1.50) | $50.00 | $10.00 | $0.00 |
| None | $40.00 | $0.00 | $0.00 |
| Support membership only | $45.00 | $5.00 | $5.00 |

The first $5.00 membership payment is included in today's $45.00. The next payment is due next month. Try matching the same selections in both versions. The totals agree, but who chose the extras? **Reset** restores the current version's defaults. Switching versions always loads the new version's defaults.

## Test two deadlines

Open **Urgency**. At noon, both offers promise 10% off for ten minutes. Time moves only when you choose **Advance time**.

1. **Advance time** to 12:05. Both offers have five minutes left.
2. **Simulate refresh**. The clock stays at 12:05. The **Misleading offer** gets a fresh ten minutes. The **Fixed offer** still ends at 12:10.
3. **Advance time** to 12:10. The fixed offer expires. Advance once more to expire both, then simulate another refresh. Only the misleading offer comes back.

**Reset** restores both offers to noon. Simulating a refresh keeps the page open and preserves your cookie draft. A browser reload clears unsaved work.

Below the timers, check the fictional shop's records. The inventory record shows four in stock at noon on May 8 despite the claim “Only 2 left”. A viewer count tells you neither how many items remain nor when they ship. The dispatch schedule gives you a shipping estimate of two business days.

## Report a banner or propose a correction

Choose **Prepare a report** in the playground to describe a new or broken rule. The report starts without a draft. Select **Include current draft** to share the current simulation as a proposal. Inspect the preview, including the host, path, labels and any free text. Remove private details before copying. Discarding the report leaves your playground draft intact.

After offline sync you can prepare a report without a connection. When online, search for duplicates, then paste into the public consent form and submit on GitHub. Edit the issue to correct details and follow the linked PR and release for updates. See the [contribution guide](../CONTRIBUTING.md) for examples. A report or simulation alone never approves a rule or changes a guide's verification status.

## What the terms mean

**Unequal visual prominence** is the issue. In this release, reviewers compare the fills of two original buttons offering opposite consent decisions. A difference is a signal for review. It establishes neither intent nor a legal conclusion.

**Equal-weight choices** is the remedy. Filled buttons use white text on dark teal. Outlined buttons reverse the colors. Both preserve the original wording, handlers, order and other controls.

## Example draft

Save as UTF-8 JSON and use **Import JSON**. The limit is 64 KiB. The output has no review authority.

```json
{
  "version": 1,
  "provider": "onetrust",
  "providerVersion": 1,
  "host": "www.example.org",
  "path": "/",
  "locale": "en",
  "accept": "Accept Cookies",
  "reject": "Reject All",
  "preset": "filled"
}
```

Use a lowercase hostname without a scheme, an exact pathname and the document language. Only bundled provider templates can select elements. The current providers are OneTrust, Cookiebot and CookieYes. No wildcards, arbitrary CSS, executable content or imported review data are accepted.

## Review checklist

1. Inspect the public page in a fresh desktop Chromium profile. Never submit a consent choice during verification. Check whether both buttons really represent opposing decisions. Record the actual language and visible names. Stop if the controls are ambiguous, inaccessible or already equally prominent.
2. Compare with [the live catalog](../extension/rules/live.json). Choose a unique ID and a new revision. The reviewer records date, region and identity. A change to the rule fields or provider definition invalidates the evidence digest generated by [the review helper](../extension/build/review.ts).
3. Test the candidate separately from the release bundle. Check keyboard order, focus, clipping at 200% zoom, sibling spacing and undo. Capture only the group before and after. Keep no cookies, page exports, URLs with query strings or user identifiers.
4. Submit the rule and its reviewed evidence together. Follow [the Cloudflare example](../extension/evidence/cloudflare-home-en/) for the two PNGs and review record. Include an independent [fixture](../extension/tests/fixtures/cloudflare-home-en.json) with the provider and original labels. Review the change in the repository before release.
5. Run `npm run test:extension`, `npm run build` and `npm run test:playground`. The extension suite generates a synthetic pair per fixture and checks negative cases. Run `npm run verify:live` separately for public sites. Compare the resulting `build/live/<id>/` crops with reviewed evidence. Network failures and regional variants require investigation.

To retry just one reviewed public page, pass its rule ID, for example `npm run verify:live -- eucsyd-dk`. A single-site check covers only that variant.

## Check both extension editions

The unpacked pilot and Chrome store edition share the same reviewed rules, evidence checks and undo behavior. Both explain recognized but unreviewed variants and offer voluntary reporting. Only the pilot includes service guide shortcuts. The PWA retains its guides and playground.

Run `npm run test:distribution` and `npm run package:extension` after changing a rule. Follow the [distribution guide](extension-distribution.md) to test the extracted ZIP before handoff. A merged rule reaches installed copies only through an extension update.

## Retire a rule

Set its `review.status` to `retired` in the live catalog and rebuild the PWA and both extension editions. Confirm it disappears from the playground and that the toolbar offers only recognition and reporting for that variant. Retain historical evidence. If coverage falls below ten sites, the release coverage check flags the shortfall. Never keep a broken rule active to satisfy that count.

Only top-level HTTPS pages are eligible. A provider may change markup, show different buttons by region, remember a prior choice or load in a frame. Missing or conflicting controls must leave the page unchanged. Service guide verification remains independent of banner reviews.
