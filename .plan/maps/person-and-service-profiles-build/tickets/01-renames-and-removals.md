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
