# Build: Person and Service Profiles

## Destination

The design in [Person and Service Profiles](../person-and-service-profiles/map.md) is built and live: sign-up replaces onboarding, approval is a background % bar, Settings is restructured under four tabs, and a booking in one Service blocks the person's time in the others. Every slice passes its acceptance check from the plan's handoff ticket.

## Notes

- **This map executes.** Unlike the planning maps, its tickets are build tasks. The design is settled in [Person and Service Profiles](../person-and-service-profiles/map.md); do not reopen it. If a build finds the design wrong, stop and raise it with the user.
- Acceptance checks and the migration live in `../person-and-service-profiles/tickets/04-handoff-acceptance.md` (`## Answer`). The field-to-consumer reference is `../provider-onboarding-settings-simplification/assets/01-onboarding-field-consumers.md`.
- Follow `docs/styleguide.md` and `docs/agents/frontend-development.md`. Use the glossary in `CONTEXT.md`.
- **Hours, places, offerings, buffers and time zone stay per Service profile.** Nothing shared moves.
- One ticket per session; commit per ticket.
- **Onboarding stays as it is for now (the user, 2026-10-03).** Sign-up replacing onboarding and the account email and phone changes wait until the user says to start them. Until then new providers still use the existing onboarding form, and the settings restructure leaves out the approval bar.

## Decisions so far

- [Renames and removals](tickets/01-renames-and-removals.md): Activity log and System Settings renamed, Maps and booking links removed, dead tab code removed; the booking-link notice moves to the sign-up ticket.

- [Admin-edited lists](tickets/02-admin-lists.md): default offering and practice setting list are per-Service admin settings (migration 0014, not yet applied); specializations need seeding through the existing admin editor.

- [Cross-Service booking check](tickets/03-cross-service-booking-check.md): a booking in one Service blocks that time in the person's others (times only, no details); overlapping hours stay allowed; the daily cap stays per profile.

- [Studying, practicing and specialization](tickets/04-profile-fields.md): the two yes/no questions with the Service's own practice list, several specializations plus other, old career status mapped on read; migration 0015 not yet applied. Content editors split into their own ticket.

- [Content editors](tickets/08-content-editors.md): testimonials page (written and video) and an online-presence section with reordering; only the three platforms the public profile shows can be added; video testimonials now show publicly.

- [Settings restructure](tickets/06-settings-restructure.md): four tabs, workspace page redirects to Appointments, switcher at the top of Settings for everyone (departs from the plan), Settings reorganised with Account Settings, chat group in the Inbox; approval bar left out.

## Not yet specified

- Email-change notice to the old address (needs a plain email sender).
- Group (Shared location) screens, owned by their own plan.

## Out of scope

- Sharing hours, places or offerings across Services; per-Service photo override; a second switcher; per-Service booking-rule overrides; a shared daily cap.
