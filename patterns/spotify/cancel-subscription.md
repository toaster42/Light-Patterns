---
id: spotify/cancel-subscription
title: Cancel Spotify Premium Subscription
summary: Cancel a recurring Spotify Premium plan and downgrade to Spotify Free without deleting your account or playlists.
execution_tier: manual
scope:
  service: spotify
  task: cancel
  account_types:
    - personal
  plans:
    - Premium Individual
    - Premium Duo
    - Premium Family
  regions:
    - global
  platforms:
    - web
prerequisites:
  - Subscription must be billed directly by Spotify (if billed via Apple, Google Play, or a carrier, cancel through that provider instead)
official_docs:
  - https://support.spotify.com/us/article/cancel-premium/
cancellation_details:
  action_type: cancel_subscription
  confirmation_method: Confirmation screen on Spotify Account page plus confirmation email showing the final day of Premium access.
  billing_consequences: Recurring charges stop immediately; no partial-month refunds are issued.
  access_consequences: Premium features remain active until the next billing date, then the account reverts to Spotify Free (playlists and saved songs remain intact).
verification:
  last_verified: 2026-12-11
  status: untested
  tested_by: ai_unverified
  what_was_tested: Drafted from official documentation; not yet verified end-to-end on a live account.
  known_limitations:
    - Cannot be canceled from the iOS or Android Spotify mobile apps; must use a web browser.
    - Family or Duo plan managers canceling will downgrade all members on the plan.
safety:
  irreversible: false
  permissions_required:
    - Spotify account login (plan manager for Duo/Family)
  warnings:
    - Canceling Premium does NOT delete your Spotify account. If you want full account deletion, use a separate deletion pattern after confirming your export.
---

## Steps

1. Open a web browser and sign in at [Spotify Account Overview](https://www.spotify.com/account/overview/).
2. Under **Your plan**, click **Change plan** (or **Manage your subscription**).
3. Scroll to **Spotify Free** and click **Cancel Premium**.
4. Follow the confirmation prompts until you reach the final confirmation screen showing the date your plan switches to Free.
5. Save the confirmation email for your records.
