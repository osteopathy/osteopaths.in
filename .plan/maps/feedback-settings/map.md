# Settings Feedback Form

## Destination

An implementation-ready specification for a simple “Give feedback” form opened from a new action in the User Settings block alongside Preferences and Notifications.

## Notes

- Domain: authenticated User feedback submitted from the Settings experience.
- Consult `CONTEXT.md`, `docs/agents/frontend-development.md`, and `docs/styleguide.md`.
- The Settings screen presents the action in the existing Preferences/Notifications block; clicking it opens the feedback form using `ResponsiveFormOverlay`.
- This map records decisions only. Implementation, migrations, tests, and deployment are downstream.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

## Not yet specified

- The internal staff/admin review surface, retention policy, and operational reporting can be specified after the submission contract is settled.

## Out of scope

- User-facing feedback status or history.
- New email or in-app notifications.
- General support-ticketing, customer-service workflow, or feedback analytics.
- Implementing the form, persistence, upload route, or admin tooling.
