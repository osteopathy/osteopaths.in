---
type: grilling
blocked_by: []
claimed_by:
---
# Decide What the Settings Panel Contains and How It Is Grouped

## Question

Today the panel is one scroll of 16 links under seven headings: Profile, Contents, Practice settings, System settings, Insights, Support, and then feedback and sign-out. The headings mix concerns — "Contents" holds Page content, Articles, Events and Testimonials; "Practice settings" holds Offerings, Availability, Appointment booking and Payments, three of which a provider touches daily while one is a one-time payout setup; "System settings" holds Appearance, Notifications and Phone number, which have nothing in common beyond not belonging elsewhere.

Decide the panel's contents and grouping. The questions that make up that decision:

- **What is in a settings panel at all.** Some of the 16 are not settings but daily tools (Offerings, Availability, Events, Articles, Analytics). Some are account matters (Phone number, Appearance, Sign out). Some are one-off setup (Payments, Credentials). Which belong in "settings", which belong somewhere a provider reaches in one tap, and which are the same thing under two names?
- **How many groups, and what are they called.** The settled constraint is that it must be easier to find things. A shorter list of better-named groups is the likely answer; the number and the names are the decision.
- **What happens to the unfinished entries.** The user decided they are hidden until they work. Apply that rule to the known cases: Notifications (an empty stub), the appointment-approval selector (disabled), the payment-mode and payment-provider options marked coming soon or not connected, and the disabled notification-channel selector. State for each: hidden entirely, or hidden only the unfinished option within an otherwise live page. State what makes an entry reappear.
- **Entries that are not what they say.** Besides Notifications, the settings list links to **Client testimonials**, which opens an empty stub ("Testimonial management is not available yet"). The hide-until-live rule applies to it too, but testimonials have no other editor, so ticket 10 decides what happens to the capability; the two answers must agree.
- **One field, two pages.** The public contact phone, the WhatsApp number and the appointment booking link are each editable on both the Public details page and the Appointment booking page, from separate field definitions. Decide the single home for each, since "easier to find" fails when a setting lives in two places.
- **Where the singletons go.** Analytics, Sponsor the platform, the feedback form and Sign out each sit in their own one-item section today.
- **The page's own framing.** Its heading, "Manage your provider account", and its intro line say little. What should it say, if anything?

This ticket decides *what goes where and what it is called*. How a provider *reaches* the panel and the features outside it is ticket 04, and how it *looks* is the prototype in ticket 05.

## Done when

Every one of the 16 current entries, plus feedback and sign-out, has a stated destination: a named group in the panel, a place outside the panel (handed to ticket 04), or removal with a reason. The groups are named and ordered. The hide-until-live rule is applied to each known unfinished item with the condition under which it returns. The decision is stated so that adding another entry later has an obvious home.

## Ruled out

Superseded on 2026-10-03. The direction moved from shortening the application form to replacing it with sign-up, and from per-Service hours, places and offerings to ones shared by the person. This question is answered, or no longer asked, by [Person and Service Profiles](../../person-and-service-profiles/map.md). Do not work it.
