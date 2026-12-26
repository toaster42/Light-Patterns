# Light Patterns terminology

| Term | Meaning | Scenario | Decision / ADR | Acceptance criterion |
|---|---|---|---|---|
| Report | A contributor's observation awaiting assessment. | A reader describes unequal cookie buttons. Even if the report is closed as a duplicate, no browser behavior changes. | [SPEC-004](../specs/SPEC-004-community-contributions.md#3-scope) | AC-1, AC-5 |
| Rule draft | A local version 1 proposal for a supported consent provider. | Importing a valid proposal enables simulation. Claimed reviewer fields invalidate the input. | [SPEC-004](../specs/SPEC-004-community-contributions.md#3-scope) | AC-3 |
| Verification | Recorded evidence for a particular artifact and scope. | A reviewer confirms a banner variant on a public page. An untested cancellation guide on the same service stays untested. | [SPEC-004](../specs/SPEC-004-community-contributions.md#3-scope) | AC-6 |
| Store edition | Chrome package focused on consent choices, undo and reporting. | On a Spotify page the store popup omits service guides. The unpacked pilot still shows them. | [SPEC-005](../specs/SPEC-005-extension-distribution.md#3-scope) | AC-1 |
| Submission-ready | A verified package with listing materials and a maintainer checklist. | A local ZIP passes review. It has no store ID, approval or installation link merely because it exists. | [SPEC-005](../specs/SPEC-005-extension-distribution.md#3-scope) | AC-8 |
| Browser assessment | An evidence record with the level of testing specified for that browser. | Edge runs the package in a clean profile. A Firefox API assessment alone cannot establish runtime support. | [SPEC-005](../specs/SPEC-005-extension-distribution.md#3-scope) | AC-6, AC-7 |
