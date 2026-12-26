# Chrome reviewer notes and privacy fields

## Instructions for the reviewer

No sign-in or paid account is needed to exercise the extension. Use a fresh desktop Chrome profile. Leave both consent choices untouched throughout.

1. Open [the Cloudflare homepage](https://www.cloudflare.com/). Look for an English banner with “Reject All” and “Accept Cookies” in different fills. Click the Light Patterns toolbar icon. For this reviewed variant, expect “Choices rebalanced” and matching fills. The labels and button order should stay intact.
2. Close the popup, reopen it and choose **Undo changes**. Expect “Original styles restored”. Reloading the page also clears the styling.
3. On [Example Domain](https://example.org/), click the icon. Expect “No matching rule” and an unchanged page. A reviewed site can also show different controls or no banner because of location, language or a prior choice. In those cases the extension leaves the page unchanged.
4. Choose **Prepare a report**. A new tab should display an empty report form. The inspected page address should be absent. Discard the form. The other link leads directly to GitHub. Neither link submits an issue.

For a repeatable local check when a live banner varies, use the project's [distribution instructions](../../docs/extension-distribution.md) and synthetic browser fixtures. The listing screenshots demonstrate the packaged behavior on synthetic content.

## Suggested privacy fields

**Single purpose.** Give the two opposing cookie choices equal visual weight on reviewed banners when the user requests it. Undo and voluntary banner reporting support this function.

**activeTab.** After a toolbar click, identify the active tab and check its URL against bundled rules. Access applies to the page the user invoked the extension on. No standing host access is requested.

**scripting.** Run the packaged inspection and styling script in the top-level document. Check the banner, apply temporary styles only when the match is safe and remove them from the same document on undo.

**Remote code.** No. All extension code and rules ship in the ZIP. The optional report links open ordinary browser tabs. Those sites supply no executable extension logic.

### Data handling

Disclose the local processing below under **Web history** and **Website content** when the dashboard asks what data the extension handles. If a field asks specifically about transmission off the device, the extension transmits neither. Confirm the live field definitions against the [privacy dashboard guide](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy) and [local processing guidance](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq).

| Data | Handling |
|---|---|
| Web history | Reads the active URL on demand. Keeps the initial URL in memory during styling to detect navigation. No persistent URL log or off-device transfer. |
| Website content | Reads document language, page structure, consent labels and visual properties. Checks for changes while styling is active. No content sent off device. |
| Other categories | No account, credentials, communications, payment, health or location collection. No tracking of clicks, pointer movement or typing. No analytics. |

Use the [public policy](../../docs/extension-privacy.md) for the distinctions between the extension, the web app and GitHub. Check the actual dashboard language before certifying [Limited Use](https://developer.chrome.com/docs/webstore/program-policies/limited-use). The code uses data solely for the disclosed user-facing feature. It does not sell data, share it for unrelated purposes or make credit decisions. Only the maintainer may attest to these practices and submit.
