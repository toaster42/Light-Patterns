---
id: spotify/cancel-subscription
title: Cancel Spotify Premium Subscription
summary: Stop renewal of a Spotify Premium plan billed directly by Spotify in the US and check when your account switches to Free.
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
    - US
  platforms:
    - web
prerequisites:
  - Spotify bills you directly. For Family or Duo, you manage the plan.
official_docs:
  - https://support.spotify.com/us/article/cancel-premium/
  - https://support.spotify.com/us/article/canceled-but-still-charged/
  - https://support.spotify.com/us/article/refund-policy/
cancellation_details:
  action_type: cancel_subscription
  confirmation_method: Look for a scheduled switch to Free or an active Free account. A next payment date means renewal is still active.
  billing_consequences: Cancellation stops renewal. A payment may already have gone through. Check Spotify’s refund policy for eligibility.
  access_consequences: Paid access lasts through the current billing period. A zero-priced trial ends immediately. You keep your account, playlists and saved music.
verification:
  last_verified: 2026-12-25
  status: untested
  tested_by: ai_unverified
  what_was_tested: Reviewed Spotify’s US support articles only. No account was accessed. The screens, cancellation and billing outcome remain untested.
  known_limitations:
    - Instructions cover the US web flow. Other regions and billing providers may differ.
safety:
  irreversible: false
  permissions_required:
    - Spotify account login (plan manager for Duo/Family)
  warnings:
    - Canceling a zero-priced trial switches you to Free immediately. You cannot reactivate that trial.
    - If you manage Family or Duo, tell members before canceling. Everyone loses Premium at the end of the paid period.
---

## Check who controls renewal

Sign in to your [Spotify account](https://www.spotify.com/account/overview/) and open **Manage your plan**. Check **Payment**.

- **Partner billing.** Use the provider’s contact link to cancel through that provider.
- **Family or Duo member.** Leaving removes you from the plan. Only the manager can cancel it for everyone.
- **Already on Free.** There is no subscription to cancel on this account. If you still see charges, check whether you used another account.

## Cancel a directly billed plan

1. If you have an individual plan or manage a shared plan, select **Cancel subscription**.
2. Review the effects on access. If you want to stop renewal, follow the prompts through the confirmation message. Canceling Premium does not delete your account.
3. Reopen your account and check **Payment** under **Your plan**. A date for switching to Free confirms cancellation. If a next payment date still appears, revisit the steps and check that you reached confirmation.
