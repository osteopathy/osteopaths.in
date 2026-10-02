# Provider Onboarding and Settings Simplification

> **Superseded on 2026-10-03 by [Person and Service Profiles](../person-and-service-profiles/map.md).** The direction changed from shortening the application form to replacing it with sign-up, and from per-Service hours, places and offerings to ones shared by the person. Tickets 01 and 02 stay as the record (and the field table is still the reference for what each old field fed); tickets 03 to 10 are ruled out.

## Destination

A handoff-ready design for a simpler provider onboarding flow and a simpler main settings panel: what an applicant is asked before submitting, what moves into a post-approval "finish your profile" checklist, what the settings panel contains and how it is grouped, and how a provider reaches every feature they own — decided clearly enough that an implementation map can build it without reopening any of it.

## Notes

- **Settled at charting, by the user — do not reopen:**
  - **Plan first, build later.** This map decides; it builds nothing. An implementation map (`provider-onboarding-settings-simplification-impl`) executes afterwards.
  - **Four pains, all real:** things are hard to find; onboarding is too long to start; unfinished items look like working settings; the same data is asked in two places.
  - **Direction for onboarding:** ask only what review needs. Everything else becomes a "finish your profile" checklist after approval, linking to the same settings pages, so each thing has exactly one editor. *One caveat found at ticket 01: four groups of fields have no editor, so they cannot simply move; ticket 10 decides each. The direction itself is not reopened.*
  - **Unfinished settings are hidden until they work**, not badged "coming soon".
- **Audience:** applicants filling onboarding for the first time, and approved providers using settings day to day. "Easier to understand" must hold for both.
- **Domain:** a Service provider applies to one Service; a person in two Services applies twice. Use the `CONTEXT.md` terms Service, Service provider, Public profile, Practice location, Offering and Schedule window. "Finish your profile" is a new term; ticket 07 names it and records it in `CONTEXT.md`.
- **Review mode is per Service and changes the question.** A Service reviews applications by hand (`manual`) or approves them on submission (`auto_approve`). Under `auto_approve` the provider row, and so the public profile, is created the moment the application is submitted. "What review needs" and "what a live profile needs" are therefore different things, and ticket 02 separates them.
- Per-Service overrides can already hide fields or whole steps for one Service (multi-service onboarding). Any new step list has to survive that.
- **Related maps, not to be reopened:**
  - [Multi-Service Platform Implementation](../multi-service-platform-impl/map.md) built per-Service review mode and hidden fields.
  - [Canonical Codebase Patterns](../canonical-codebase-patterns/map.md): its route-ownership ticket already covers converting the 536-line onboarding route. This map decides what onboarding contains; that map decides how its code is shaped. Do not duplicate it.
  - [Codebase Styleguide](../codebase-styleguide/map.md): the form system and its entry anatomy stay as they are.
- Follow `docs/agents/frontend-development.md` for any mobile rule: 44px targets, safe-area padding, scrollable overlays.
- Consult `grilling` and `domain-modeling` on every decision ticket, and `prototype` on ticket 05.

### Verified evidence (measured 2026-10-02 from the code; do not re-survey)

| Finding | Measurement |
|---|---|
| The settings panel is one long scroll | **16** links in **7** headed sections, plus feedback and sign-out (`profile-settings/index.tsx`) |
| The tab bar reaches little | **5** fixed tabs: Appointments, Clients, Inbox, Payments (only when online collection is on), Settings |
| Most features sit behind Settings | Offerings, Availability, Events, Articles, Testimonials, Page content, Analytics, Locations and Credentials are linked only from the settings list, not from the bar or the dashboard |
| The community chat group has no entry point | Only the route file and a navigation metadata map mention its path; nothing in the UI links to it |
| Unfinished entries look live | Notifications is an empty stub ("not connected yet"); the appointment-approval selector is disabled "coming soon"; payments read "(coming soon)" and "Razorpay (not connected)"; the notification-channel selector is disabled "next phase" |
| The workspace dashboard repeats the bar | "Your workspace" renders the same five tabs, and shows Payments even where the bar hides it |
| An older navigation system is dead | The "choose your own 3 tabs" code (`DEFAULT_PROVIDER_APP_TABS`, `readProviderAppTabs`) is read by no screen; only the module catalogue is still used, to fill a select field and a marketing page |
| Onboarding is long | **6** steps and **52** answerable fields (up to about 50 for any one applicant), plus phone verification and, for a new account, a password; a draft is kept in the browser per Service. *Corrected from "roughly 70", which counted grouping containers; see [the field table](assets/01-onboarding-field-consumers.md).* |
| One piece of data, two editors | Availability, location, credentials, services/offerings and social links are asked in onboarding and edited again on separate settings pages, from separate field definitions |
| Auto-approve publishes on submit | Under `auto_approve` the application is approved and the provider row is created in the same transaction |

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Map What Each Onboarding Field Feeds](tickets/01-what-each-onboarding-field-feeds.md): 52 fields mapped to their consumers. Reviewers see only 10 of them (and cannot open the required credential evidence), seven fields have no consumer at all, a bookable provider needs only a name, address and hours, and four groups (social links, testimonials, video testimonials, buffers) have no editor after onboarding, which the checklist direction cannot absorb; that became a new ticket.
- [Decide the Minimum an Application Must Contain](tickets/02-minimum-an-application-must-contain.md): one gate (approval makes the profile Public and bookable at once, so the checklist gates nothing); the first run drops from 52 fields to 11 required plus optional credentials; evidence is shown to reviewers; each Service's admin sets its default offering; Services can only hide optional fields. Adds the term Application to `CONTEXT.md`.

## Not yet specified

- **A wording pass.** The label and description of every settings entry and every onboarding step, so "easier to understand" holds sentence by sentence. It cannot be written until tickets 03 and 06 fix the structure.
- **What existing providers see.** Providers who already completed the long onboarding should not be shown a checklist of things they have done. How the checklist treats them depends on ticket 07's definition of "complete".
- **Per-Service differences in the checklist.** Whether a Service that hides a field also drops its checklist item. Ticket 02 settled that Services can only hide optional fields and that only years in practice and credentials remain hideable in the first run, so this now depends on ticket 07 alone.
- **Reminders to finish.** Nudging providers who stop part-way through the checklist needs notification delivery, which does not exist yet. It cannot be specified until that does.
- **Larger screens.** Whether the settings hub lays out differently on tablet and desktop. The panel is built mobile-first today, and nothing here has shown it matters yet.

## Out of scope

- **Building any of it.** This map decides; the implementation map builds. Ticket 09 defines what that map receives.
- **Building the unfinished features.** Notifications, approval modes and online payment collection are hidden until they work; making them work is separate product work.
- **Changing review policy.** Whether a Service reviews by hand or auto-approves is Service admin work, not decided here.
- **Redesigning the admin application-review screen.** Showing a field the minimum says review needs, such as credential evidence, is in scope as a handoff item; restyling or restructuring the screen is not.
- **Building the missing editors.** Whether social links, testimonials and buffers need settings editors is ticket 10's decision. Building any it calls for belongs to the implementation map.
- **Public marketing pages** (`/brand`, `/proposition`).
- **Reopening settled direction** (see Notes), and the decisions of the related maps.
