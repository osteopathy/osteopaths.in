---
type: grilling
blocked_by: []
---
# Define the Analytics Area Navigation Contract

## Question

How should the provider-app analytics area appear immediately below Notifications, including its route/module identity, label, icon, desktop/mobile navigation behavior, and relationship to the existing Notifications page?

## Done when

The placement and navigation contract is explicit enough to implement without inventing provider-app information architecture.

## Preparation notes

- The existing provider-app route/module pattern supports a sibling `/osteopathy/analytics` route.
- Notifications is already a module and is listed in the Settings “System settings” area.
- The bottom app bar exposes three configurable feature tabs plus fixed Settings; adding Analytics to the module catalogue would make it selectable.
- The provider shell is mobile-width (`max-w-md`) and has no separate desktop navigation surface.
- Recommended option from investigation: sibling `/osteopathy/analytics`, listed immediately after Notifications, with direct module metadata.

## Answer

Use the sibling route `/osteopathy/analytics` under a separate **Insights** section in provider-app/module navigation. Keep Analytics out of the configurable bottom-bar tabs; it is settings/module navigation only.
