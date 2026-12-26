# Contributing to Light Patterns

You can report a problem in plain language. You do not need to identify a consent provider, write code or try an irreversible action.

## Report a problem

1. [Search existing issues](https://github.com/toaster42/Light-Patterns/issues?q=is%3Aissue), including closed ones. Search by public host or guide title. Add new evidence to a matching discussion.
2. Choose [Prepare a report](https://light-patterns.vercel.app/#report) in the catalog or browser companion. For a consent proposal you can also start in the [playground](https://light-patterns.vercel.app/playground) and explicitly include a draft. A draft simulates a change and grants no approval.
3. Review the entire preview. Remove personal data, credentials, cookies, private paths, URL queries and fragments, account details and exports. Check free text and any proposed draft yourself. Copy the text including the backticks. If clipboard access fails, select the preview and copy manually.
4. Open the [consent banner form](https://github.com/toaster42/Light-Patterns/issues/new?template=consent.yml) or [guide and migration form](https://github.com/toaster42/Light-Patterns/issues/new?template=catalog.yml). Sign in to GitHub, give the issue a short public title and paste the text. You may also fill out either form by hand. Review the title and body again before submitting. **Anyone can read a submitted issue.**
5. Save the issue link to follow progress. Opening GitHub or copying a preview does not file an issue. To correct a report, edit the issue and explain what changed in a comment. If private details slipped through, remove them promptly and ask a maintainer on the issue to help remove the sensitive history without repeating it.

After [offline sync](docs/offline-pwa.md), you can prepare a report without a connection. Keep the tab open or save your own copy before leaving. Reconnect to search or submit on GitHub. There is no upload queue.

## How to follow a report

Maintainers record decisions in issue comments. Include the current outcome, evidence, next action and a link to the original discussion or relevant PR. Closing an issue alone never means a fix shipped.

These examples use fictional reports. Follow the links in the actual issue to find the current status.

| Outcome | Example maintainer response |
| --- | --- |
| New report | We received the report about unequal choices on example.org. We will check the English banner. |
| More information needed | We saw different controls. Please share the visible labels and language without a page capture. |
| Duplicate | This matches the variant in issue A. We closed issue B as a duplicate. Follow issue A for updates. |
| Declined | Both buttons have matching fills on this variant. We are closing the report. A different variant can be reviewed separately. |
| Under review | The linked PR includes a proposed correction. We still need to verify undo. |
| Reviewed | Undo passed and the PR merged. The next companion build will include the change. |
| Released | Companion version 1.2.3 includes the English example.org fix. See the linked release for installation steps. |

## Review a consent rule

- In a fresh profile, verify the exact public HTTPS host, path, language, provider and opposite button labels. Record the date, region and reviewer. Never select a consent option.
- Follow the [rule guide](docs/pattern-rules.md) for a new or broken rule. Include before and after crops of only the button group, a matching independent fixture and a review record for the revision. Check keyboard focus, layout and that undo restores the original state.
- Run `npm run test:extension`. Missing evidence or a stale digest blocks release. Recheck changed rules and retire unsafe ones. Only reviewed rules can change live pages.

## Review a guide or migration

- Identify the service, task, affected step, destination if any, date, scope, observed result and limitations. Separate cancellation from account deletion. Use synthetic data and leave irreversible steps untested when necessary.
- Correct the relevant [guide](patterns/) or [migration](migrations/). Preserve the distinction between `untested`, `partial`, `tested` and `outdated`. A banner review cannot verify a guide. A successful export alone cannot verify a whole migration.
- Run `npm run validate`. Link the issue and record evidence in the PR. Passing schema checks does not establish that a service still works as documented.

**Synthetic example.** On 2026-12-25, a reviewer on the English desktop site for Example Music followed step 3 of the cancellation guide. The expected Cancel button had moved from Settings to Plan. The reviewer stopped before confirmation. Flag the old instructions as outdated and describe the corrected path as partially checked. Cancellation and billing effects remain unverified.

## Try the workflow locally

From a clean checkout, run `npm ci` and `npm run dev`, then open [the local catalog](http://localhost:3000/#report). Enter `example.org/news`, describe two differently styled cookie buttons and preview the report. Discard it without submitting. Repeat with the fictional cancellation example above. For production checks including offline operation, follow the [browser test instructions](docs/offline-pwa.md).
