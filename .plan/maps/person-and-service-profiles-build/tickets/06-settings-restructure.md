---
type: task
blocked_by: [01, 04, 08]
claimed_by:
---
# Settings restructure and tabs

## Question

Tabs become Appointments, Clients, Inbox, Settings; remove the workspace page. Settings (**leave out the approval bar until the sign-up ticket is built**): Service switcher at the top (only with two or more spaces), Profile, Service profile, Location, Availability, Offerings, Insights with Activity log, System Settings, Account Settings (phone, email, connected accounts hidden until real, Sign out, feedback, Sponsor). The community chat group appears inside the Inbox, hidden for a pending profile.

## Done when

Acceptance checks 3 and 6; every provider feature has exactly one primary way in, listed in a table. Committed with tests; the styleguide is followed.

## Answer

Built on 2026-10-03.

- **Tab bar:** Appointments, Clients, Inbox, Settings. No Payments tab (reached from Settings) and no workspace page: `/$service/dashboard` now redirects to Appointments, so sign-in and old links still work.
- **Service switcher:** moved from the top of every screen to the top of Settings. **Departure from the plan, chosen by the user:** it is shown for everyone, not only with two or more spaces, so a one-Service provider can still join another Service from it. The switcher's Service entries now open Appointments.
- **Settings page:** switcher, then Profile, Contents, Practice settings, Insights, System Settings (Theme), Account Settings (phone number, Sponsor the platform, feedback, Sign out). The Activity log stays hidden behind its flag. **The approval bar is not included**; it belongs to the deferred sign-up ticket.
- **Community chat group:** a "Community chat" row at the top of the Inbox, hidden while the profile is pending.
- **Not done:** the plan's "connected accounts" and "update email" rows in Account Settings, which belong to the deferred account ticket.
- **Checked:** 333 tests pass; typecheck is clean in every file touched. Not opened in a browser.

**Where to find each provider feature (one primary way in):**

| Feature | Primary way in |
|---|---|
| Appointments, Clients, Inbox | Tab bar |
| Community chat group | Inbox, top row (not for pending profiles) |
| Public profile, online links | Settings > Profile > Public profile |
| Locations, Credentials, Testimonials | Settings > Profile |
| Page content, Articles, Events | Settings > Contents |
| Offerings, Availability, Appointment booking, Payments | Settings > Practice settings |
| Analytics, Activity log (hidden) | Settings > Insights |
| Theme | Settings > System Settings |
| Phone number, Sponsor, Feedback, Sign out | Settings > Account Settings |
| Switch or join a Service | Top of Settings |

**Revised by the user on 2026-10-03, after this was built:** Settings is now General (Profile, Locations, Availability), Practice Settings (Therapies and sessions you offer, Preferences), Content (Articles, Events, Testimonials, Credentials & Certificates), Insights (Analytics, Activity Log), System Settings (Account, Appearance), then Sponsor the platform, Give Feedback and Sign out as plain rows. The user's list omitted **Payments** and **Page content**, so both were kept (under Practice Settings and Content) rather than losing their only way in; the user can say if they should go. "Account" opens the phone number page for now, where the phone number change lives. The Activity log is always shown, so its on/off flag was removed.

**Hidden at the user's request (2026-10-03):** the Payments and Page content links are removed from Settings. Their pages and routes are untouched and still work by address, so restoring either is a one-line link.
