# Light Patterns

**Bringing balance to the ’Net since 2026.**

Light Patterns is a crowdsourced catalog of practical methods for moving away from an online service. It helps people **export their account information, cancel subscriptions, and import the useful parts of that data into a different service**. AI can help discover and test methods; anyone can use them, with or without AI.

When someone finds a reliable method, others should be able to find it, reuse it, and improve it instead of starting from scratch. Sharing what works reduces duplicated effort and unnecessary AI compute.

## What belongs here

A *pattern* is a reusable, documented method for a specific service or migration. It might be a manual walkthrough, an official export/import workflow, an API-based approach, or a script. Patterns can cover a single step or a complete migration:

| Task | What a pattern can explain |
| --- | --- |
| **Export** | Where to request or download account data, which formats are available, what is included or omitted, and how long an export takes. |
| **Cancel** | Where to cancel, whether to cancel a subscription or delete an account, how to confirm the action, and when access or billing ends. |
| **Import** | How to move useful data to another service, which fields map, and what must be converted, checked manually, or left behind. |

An export is not always a backup of everything: attachments, history, or relationships may be missing. A subscription cancellation is not necessarily account deletion. Patterns should make these distinctions and any limitations clear.

## Use a pattern

This repository is starting with documentation. There is currently no application or command-line tool to install, and no service-specific patterns are published here yet.

When patterns are available:

1. Search for the source service and, if relevant, the destination service and task (export, cancel, or import).
2. Check when the method was last verified, whether it applies to your account type or region, and what is known to be unsupported.
3. Follow the steps and verify the result. Keep a local copy of the export and check that important data arrived before deleting anything or relying on the new service.
4. If a pattern is outdated or you discover a better approach, report it or update the existing pattern rather than creating a duplicate.

## Contribute a pattern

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
