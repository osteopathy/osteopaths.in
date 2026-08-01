# Profile section end-to-end

Type: task
Status: done
Blocked by: 01, 02

Notes:
- The provider profile work is implemented against the current direct database-push workflow.
- No migration files are required for this change; schema updates are applied through Drizzle push.

## Question

Deliver the profile section: `service_provider.profile_photo_url` migration (moving ownership off `userApplicationTable`), the Settings route (tab picker + profile image), and the Public Details editor.

Reference: plan Tasks 2 and 6 in `docs/superpowers/plans/2026-07-23-provider-mobile-app.md`.

Done when an osteopath can edit their public details and profile photo from `/app` and configure their three bottom-bar tabs.
