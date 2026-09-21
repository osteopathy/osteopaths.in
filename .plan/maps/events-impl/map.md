# Events Module Implementation

## Destination

Ship the events module end to end, in tested, reviewable increments: provider-side event management, a public Event page, `/events` list and profile listing, a guest registration flow with private pages, attendance and walk-ins, door-staff check-in links, direct-payment paid Events, Certificates, organizer notifications, admin oversight, and registrant data retention. Each ticket lands a working slice, and the last one proves the whole flow through a real browser.

## Notes

- Source decisions: [Events Module Specification](../events-module/spec.md) and the 22 resolved tickets of the [events module map](../events-module/map.md). This map builds exactly what they specified and reopens none of it. Where a ticket here says "per" a planning ticket, that ticket holds the detail and the reasoning.
- Domain: events, their organizers, registrations, attendance and certificates. Canonical terms are in `CONTEXT.md` (Event, Event organizer, Registration, Registrant, Companion, Walk-in, Waitlist, Attendance, Certificate, Signatory, Check-in link, Registration link, Registration fee, Attendance mode, Unlisted event, Event contact, Returning registrant, Anonymised registration). Do not call a Registration a booking, a ticket or an Appointment.
- Do not merge the throwaway prototype. `prototype/events-registration` (commit `4707e46`) holds the registration UI variants; read it for layout and wording, then build the real thing on the app's own components.
- The schema is a rebuild of the event tables and must ship as one migration with a safety guard (see the schema ticket). Migrations that touch a shared database are run by the person who owns it; never apply one to a live database from an agent session. Renumber the migration when merging, as other branches also add migrations.
- Follow the repo's conventions: TanStack Start file routes, Drizzle on libsql, server functions beside features, tests beside code. Keep unused legacy columns inert as the schema ticket says.
- There is no email, SMS or push sender. Nothing may assume one.
- The payment foundation (appointment refunds, coupons, provider connection activation) is a separate map. Paid Events use direct payment and record status only; do not build online collection here.
- Every ticket must leave a tested, reviewable slice, verified in a real browser where it has a screen.
- Each slice should keep the app working: features that read a dropped legacy column move in the same slice that drops it.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

## Not yet specified

The route to the destination is specified by the planning map. What is unticketed is work the planning map deliberately left undecided, to graduate once this map is nearly done:

- **Duplicating an Event** into a new draft (what carries over: settings, sessions and team, never Registrations).
- **Discovery beyond the global list:** a per-Service events listing, a hub view, text search, a place or distance filter and a calendar.
- **Sharing and SEO:** an Open Graph image, structured event data and cover images.
- **Provider analytics for events:** Registrations and page views in the analytics module.
- **Certificate page design:** the visual template and print layout, and whether a withdrawal reason is shown publicly.
- **Legal review actions:** whatever the review of the registrant data handling ticket's list requires (retention period, children's data, health details, the privacy policy wording).

## Out of scope

- Recurring events, email reminders and platform-sent WhatsApp messages (ruled out on the planning map).
- Fixing the payment foundation and switching on online collection for Events: a separate map. See [Decide Whether Paid Events Wait for the Payment Foundation](../events-module/tickets/16-paid-events-sequencing.md).
