# Gate 2 review for SPEC-010

Approved for branch delivery and pull request creation.

Approval mode standard
Delivery scope {"steps": []}
Repository .

Run RUN-20261227-003 from e97e2b29c96c9bb50b5e2c1f941209f17e58e10445a28105714702869a8fe3a8
Approved spec factory/specs/SPEC-010-artificial-urgency.md
Worktree digest 115e30c8fb0b5ab1f160173402e62b572ee35adbabdea3270d362169c1ec1a60

## 1. Summary of Changes

Urgency joins the four existing offline playground activities. Both offers start at noon with ten minutes left. Advance once, simulate a refresh and advance again. At 12:10 only the fixed offer expires. Two fictional shop records illustrate how to check stock and popularity claims.

## 2. Acceptance Criteria Traceability

See the [approved specification](../../specs/SPEC-010-artificial-urgency.md) and [verification receipt](verification-passed.json).

| Criterion | Evidence |
| --- | --- |
| AC-1 | Keyboard entry from the existing picker, two named offers, shared controls and no purchase or navigation. |
| AC-2 | All six rows of the timing example reproduced in the browser. Advancing browser time by 24 hours alone changed nothing. |
| AC-3 | Checked exact expiry, repeated refresh, reset, re-entry and day rollover. At midnight a simulated refresh restored only the misleading offer. |
| AC-4 | The fictional inventory record shows four items at noon on May 8. The dispatch schedule estimates two business days. The invented viewer count establishes neither fact. |
| AC-5 | Chromium and WebKit after homepage sync and disconnection. No interaction requests, storage changes or navigation. Simulated refresh preserved the draft and a real reload cleared it. |
| AC-6 | Keyboard focus, polite atomic status and nine captures across desktop, 320 px and 200% zoom. Checked overflow at 14 additional widths. |
| AC-7 | Walked the three guides and introduction against production. Verified the isolated patch applies without CI, extension or SPEC-008 changes. |

## 3. Automated Verification Receipts

All 33 tests passed across playground (10), PWA (7), contributions (4), extension (10) and distribution (2). Clean installation, catalog validation and unrelated regression suites ran in a temporary copy. Build, lint, types, whitespace checks and the two playground-related suites passed locally. A separate 5,000-action model check agreed with an independent UTC clock. See the [test audit](traces/test-diff-audit.json) and receipt for the failing stub and previous production build.

## 4. Adversarial Review & Remediation Summary

Code review flagged ambiguous timer wording and a missing explanation of what viewer counts establish. Revised both sentences, rebuilt and reran the playground and PWA suites. Independent code review and fresh visual QA approved the updated version. See the [verification receipt](verification-passed.json).

### Patch Risk & Blast Radius

- **Patch Risk** - medium.
- **Blast Radius** - shared activity picker, local simulation, responsive styles, offline assets and reader guidance.
- **Risk Rationale** - the fifth button changes keyboard order and wrapping for all activities. Browser tests cover the new focus order, cold offline use and retained cookie edits. The simulation has no persistence, timer service or extension dependency.
- **Caveats / Residual Risk** - Chrome exposed the live status in its accessibility tree. Screen reader speech was not tested. Shared documentation also contains local-only edits requiring selective staging.

## 5. Efficiency & Cost Telemetry

Four implementation tasks in three waves. Two independent checks covered the integrated feature. Billing metrics unavailable.

## 6. Linear Walkthrough & Key Trade-Offs

1. `page.tsx` introduces the comparison. `Playground.tsx` mounts Urgency on selection while keeping the cookie editor mounted.
2. `urgencyModel.ts` tracks elapsed minutes and a renewable deadline. It computes both offers from the same instant before formatting the time.
3. `Urgency.tsx` connects the three buttons to the reducer, renders both outcomes and provides one concise status update.
4. `studio.module.css` wraps the selector and stacks the offers in reading order on small screens.
5. `urgency.test.ts`, `studio.test.ts` and `catalog.test.ts` cover boundary conditions, rendered behavior and offline use.

**Rejected Alternatives** - a real reload loses unsaved work. A wall clock makes readers wait. Showing one offer at a time obscures the difference at expiry. The chosen layout requires scrolling on narrow screens.

## 7. Spec Delta & Public Docs Reconciliation

No scope changes. README, pattern rules, offline guide and page introduction reflect the fifth activity and its behavior. The local working tree also contains unrelated local work. Only the two SPEC-010 glossary entries and matching roadmap line belong in this delivery.

## 8. Kaizen Lessons Captured

No new promotion proposed.

## 9. Rollback Plan

Revert the activity, selector changes and related guidance. Rebuild the PWA and verify the previous four activities after a fresh sync. No data migration is needed.

## 10. Gate 2 Approval Checklist

- [x] Verify all seven acceptance criteria, public instructions and independent reviews.
- [x] Obtain approval to commit and push SPEC-010 and open a pull request against main.
- [x] Inspect the staged paths and shared hunks to exclude SPEC-008 and CI. Leave merge and deployment for separate authorization.

## Changes

Only SPEC-010 is included. The CI workflow, previous runs and unrelated documentation hunks remain local.
