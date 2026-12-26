# Gate 2 review for SPEC-005

Approved for branch delivery and pull request creation.

Approval mode standard
Delivery scope {"steps": []}
Repository .

Run RUN-20261225-002 from b1b5eed9326a3bc8f385c3704076fbdb9da5770807ae4f415eb502cd4bd495d8
Approved spec factory/specs/SPEC-005-extension-distribution.md
Worktree digest 595566112e891be3297c53cc6458e23d923d7dd94d6887b1e925cc9e741fc530

## 1. Summary of Changes

The Chrome edition handles cookie choices and voluntary reporting on demand. The unpacked pilot retains service guides. The PWA and reviewed rules are unchanged.

The `build/store/light-patterns-chrome-0.1.0.zip` is the sole upload candidate. Keep the `build/store/light-patterns-0.1.0-review-materials.zip` separate. Both files are local build artifacts. The [listing](../../../extension/store/listing.md), [privacy policy](../../../docs/extension-privacy.md), [review instructions](../../../extension/store/review.md) and [browser evidence](../../../docs/browser-compatibility.md) travel with the branch.

## 2. Acceptance Criteria Traceability

- **AC-1** — Both build orders exercised in the clean copy. The guide catalog stays in the pilot. The extracted extension on a private Spotify fixture offered no guide. Catalog and offline PWA tests passed.
- **AC-2** — Two builds and a clean copy reproduced 84ad6b6104c69e8165ce68f58dfa68545d9cb69b47bca838086a8091d82f3797. Python zipfile compared all eight paths, timestamps and bytes to staging and extraction. Checked four icon sizes. Corrupt archive inputs, missing review evidence and a preview origin were rejected.
- **AC-3** — Chrome 159.0.8154.113 exercised reviewed, ambiguous, equal-fill, unreviewed and restricted fixtures, keyboard focus, native 200% zoom, preserved handlers and undo. The extracted content script passed all four Chromium engine tests.
- **AC-4** — Manifest limited to activeTab and scripting. Inspected popup and content code. Interception showed zero requests on inspection and undo, no consent events and only fixed destinations with no opener or referrer on explicit reporting from a private URL.
- **AC-5** — Reviewed English fields, permissions, privacy, support and reviewer steps. Inspected four icons and two 1280 by 800 sample captures with genuine packaged popup states. Support returned HTTP 200. Verify the policy on main after merge.
- **AC-6** — Edge 159.0.4402.78 loaded the identical extracted package in a fresh profile. Toolbar activation, rebalancing, undo, unreviewed no-op and reporting passed on Windows.
- **AC-7** — Reviewed docs/browser-compatibility.md for manifest, API, testing, signing and privacy requirements with Mozilla links. Firefox was assessed by documentation only.
- **AC-8** — Clean source copy with npm ci, production build, validation, all suites and package inspection. Recovery built 0.1.1 in a temporary copy, verified all non-manifest files unchanged, then reproduced 0.1.0. Hand off only after public links and version are rechecked. No upload.

## 3. Automated Verification Receipts

See the [command results and test oracles](verification-passed.json), [test diff audit](traces/test-diff-audit.json) and [task graph](task-graph.json). The clean copy used the locked dependencies. Tests used intercepted synthetic pages in isolated profiles. No real consent choices were made.

## 4. Adversarial Review & Remediation Summary

Independent code review and visual QA approved the snapshot with no critical or high findings. The reviewer independently checked ZIP contents and timestamps. QA repeated the two desktop browser tests and inspected all six images. The review materials now include the base revision, worktree digest and toolchain.

### Patch Risk & Blast Radius

- **Patch Risk** — Medium.
- **Blast Radius** — Extension build, shared popup, developer dependencies, CI and public documents. No new automatic execution, host access, user storage, live rules or PWA deployment.
- **Risk Rationale** — The store edition shares a popup with the pilot. Cross-edition tests guard against accidentally shipping service shortcuts. Store disclosures must stay aligned with the packaged code.
- **Caveats / Residual Risk** — Browser checks covered Windows and synthetic fixtures. A live site can change. Firefox remains untested. Before manual submission, verify the public policy after merge, version history, dashboard fields and publisher attestations.

## 5. Efficiency & Cost Telemetry

Five implementation tasks in four waves, followed by independent review and QA. Eight acceptance criteria passed. The standalone run does not supply reliable spend, token counts or cache metrics.

## 6. Linear Walkthrough & Key Trade-Offs

1. `extension/build/index.ts` checks rule evidence and selects a separate output directory, icon set and production report link. The existing manifest supplies the version.
2. `extension/popup/index.ts` conditionally renders service links. Bundling eliminates this branch and its catalog from the store popup. The same content script preserves reviewed matching and undo behavior.
3. `scripts/extension/archive.ts` checks the allowlist, permissions, assets and destinations before ordering entries and normalizing dates. `package.ts` extracts the result and writes a separate checksum.
4. Contract, archive and browser tests check invalid inputs and actual browser actions. The sample captures in `extension/listing-assets` show native popup states without relying on a particular live region.
5. CI exercises the distribution build. [Manual instructions](../../../docs/extension-distribution.md) cover the dashboard and recovery.

**Rejected Alternatives** — A single general-purpose edition would include unrelated guide shortcuts. A second codebase would duplicate consent and undo logic. Automatic store upload would bypass the maintainer's review.

## 7. Spec Delta & Public Docs Reconciliation

Matched Gate 1. README, pattern rules, distribution guide, Firefox assessment, privacy and listing documents are synchronized. The policy link returned HTTP 404 on the default branch before merge. Check the public page signed out after merge.

## 8. Kaizen Lessons Captured

Keep native browser zoom and toolbar activation in the smoke test. Tab-only captures omit the popup, so record its actual surface separately. No promotion proposal.

## 9. Rollback Plan

Before publication, discard the candidate and revert the PR if necessary. For an installed store release, use the last known good source, set a higher unused version, regenerate all evidence and repeat manual review. The temporary 0.1.1 drill was local only.

## 10. Gate 2 Approval Checklist

- [x] Verify scope, tests, trade-offs and documentation against the approved spec.
- [x] Approve committing and pushing `feature/extension-distribution` and opening one pull request against `toaster42/Light-Patterns` main.
- [ ] After merge, verify public URLs before the maintainer handles submission.

No merge, tag, publishing, Vercel deployment, store credentials or upload is included in this decision.



## Changes
~~~
 M .github/workflows/validate-catalog.yml
 M README.md
 M docs/pattern-rules.md
 M extension/build/index.ts
 M extension/popup/index.ts
 M extension/popup/popup.html
 M extension/tests/browser.ts
 M extension/tests/contracts.test.ts
 M factory/knowledge/GLOSSARY.md
 M factory/knowledge/ROADMAP.md
 M package-lock.json
 M package.json
?? docs/browser-compatibility.md
?? docs/extension-distribution.md
?? docs/extension-privacy.md
?? extension/icons/
?? extension/listing-assets/
?? extension/store/
?? extension/tests/distribution/
?? factory/runs/.active_run
?? factory/runs/RUN-20261225-002/
?? factory/specs/SPEC-005-extension-distribution.md
?? scripts/extension/
?? tests/distribution/

 .github/workflows/validate-catalog.yml | 12 +++++++++++
 README.md                              |  4 +++-
 docs/pattern-rules.md                  |  8 ++++++-
 extension/build/index.ts               | 39 +++++++++++++++++++++++++++++-----
 extension/popup/index.ts               | 35 ++++++++++++++++++------------
 extension/popup/popup.html             |  3 +--
 extension/tests/browser.ts             | 16 ++++++++------
 extension/tests/contracts.test.ts      | 28 ++++++++++++++++++++++++
 factory/knowledge/GLOSSARY.md          |  5 ++++-
 factory/knowledge/ROADMAP.md           |  2 +-
 package-lock.json                      |  8 +++++++
 package.json                           |  3 +++
 12 files changed, 131 insertions(+), 32 deletions(-)

~~~
