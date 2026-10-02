---
type: task
blocked_by: []
claimed_by:
---
# Renames and removals

## Question

Rename Notifications to **Activity log** under Insights (hidden until it has content), Appearance to **System Settings**. Remove the Google Maps link and the external booking link (the two providers using a booking link move to built-in booking and get a one-time in-app notice). Remove the dead tab-customization code (`DEFAULT_PROVIDER_APP_TABS`, `readProviderAppTabs`, the module-catalogue select in settings), checking what the marketing page reads first.

## Done when

Each old setting has exactly one place; typecheck and tests pass; the two booking-link providers see the notice. Committed with tests; the styleguide is followed.

## Answer

Built on 2026-10-03.

- **Renamed:** Notifications is now **Activity log** (route and page title; link under Insights, hidden behind `ACTIVITY_LOG_ENABLED = false` in `profile-settings/index.tsx`). Appearance is now **System Settings** (the settings link; the page heading reads "Theme"). The section holding it is "Device & account".
- **Removed:** the Google Maps link and the external booking link from provider settings, the location editor and the onboarding form. The public profile now always uses built-in booking, and its map link is built from the address. Database columns are left in place; they go when the old onboarding is retired.
- **Dead tab code removed:** default tabs, normalize/read/write helpers, the three-tab select fields and their tests. The module catalogue stays because the Kaal Gyan presentation page reads it.
- **Not done:** the one-time in-app notice for the two providers who used a booking link. The app has no in-app notice mechanism yet, so it moves to the sign-up ticket.
- **Checked:** 302 tests pass; typecheck is clean in every file touched.
