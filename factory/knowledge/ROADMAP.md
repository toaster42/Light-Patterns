# Light Patterns Roadmap (Now / Next / Later)

_Bootstrapped 2026-12-24. Current package version **v0.1.0**. Planning starts at SPEC-001._

The [foundational principles](../../README.md#foundational-principles) apply to every milestone.

## Shipped (for context)

| Version | Spec | Theme |
|---|---|---|
| v0.1.0 | — | Repository baseline with web catalog, service guides and migration data |
| v0.1.0 | [SPEC-001](../specs/SPEC-001-browser-companion.md) | Unpacked Chromium companion with one reviewed Cloudflare rule, one-click undo, service guides and voluntary reporting |

## Minor Patches (In Flight / Out-of-Roadmap)

None recorded.

## Now

1. **[SPEC-002 — Pattern engine](../specs/SPEC-002-pattern-engine.md)** (approved for delivery)
   - Share provider rules, presets and terminology between the Chromium companion and a PWA playground.
   - Verify at least ten distinct public sites across OneTrust, Cookiebot and CookieYes. Include reproducible examples and regression tests for every released rule.

## Next

- Complete PWA offline access, installation, search and deployment.
- Build a contributor workflow for reporting, reviewing and verifying patterns.

## Later

- Prepare extension distribution and evaluate other browser families.
- Evaluate neutral wording for guilt-based prompts, buried cancellation actions, preselected extras and artificial urgency.

## Risks / Dependencies

- Sites vary by region, language and account. Verify each supported layout separately.
- Catalog guide verification and live page rule verification are independent.

## Open Questions

- Which additional sites should get priority based on reports from the pilot?
