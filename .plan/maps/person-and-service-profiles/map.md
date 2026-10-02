# Person and Service Profiles

## Destination

A handoff-ready design for sign-up, settings and the data behind them, built on one idea: **share the person, wall the Service.** One account per person; one Service provider profile for each Service they join; the things that are physically one human's (time, places, offerings) shared across their Services; everything that makes a Service its own (public face, approval, rules, clients, community) kept inside it. Decided clearly enough that an implementation map can build it without reopening any of it.

## Notes

- **This replaces [Provider Onboarding and Settings Simplification](../provider-onboarding-settings-simplification/map.md).** That map asked how to shorten the application form. The direction moved to removing the form altogether. Its tickets are closed as superseded; its field table (`assets/01-onboarding-field-consumers.md`) is still the reference for what each old field fed. What survives from it: credential documents are shown to reviewers; each Service's admin sets its default offering, with a fallback of "<Service name> Consultation".
- **Plan first, build later.** This map decides; an implementation map builds.

### Settled with the user (2026-10-03). Do not reopen.

**Sign-up and approval**
- The onboarding form becomes **sign-up**: a sign-in page with verified email and verified mobile number. No application form.
- The profile is built afterwards in settings, with a **live "% complete"**. Profile approval runs in the background and shows as a progress bar on the settings page. **Decided: one bar, three stages.** *Complete your profile* (the must-haves), then *Under review*, then *Live*. Review starts only once the must-haves are done, so a profile never goes live thin. **The must-haves are name, profile photo, place (address) and weekly hours.** Contact phone is not a separate must-have: it defaults from the phone verified at sign-up. Everything else on ticket 01 is still open.
- **Email is verified after sign-up.** Phone is verified at sign-up; email later, with a banner. Sign-up does not wait on an email service. The rules for an unverified account and for changing email are ticket 03.
- A person's Service provider profile exists from the moment they join a Service and is not public until approved. So the pending profile is the application; the separate application record has no remaining job.

**Settings**
- **Removed:** Google Maps link and the external booking link (2 of 24 providers use each; the booking link replaces built-in booking for those 2, so they move to built-in booking).
- **Renamed:** Notifications becomes **Activity log**, under Insights, hidden until it shows something real. Appearance becomes **System Settings** (per device, saved in the browser).
- **Account settings:** update phone, update email, connected accounts (future, hidden until real).
- **Service profile:** "Are you studying?" with the stage list; "Are you practicing?" with the practice setting list. These replace status, role, practice model and patient groups. **Specialization** is chosen from that Service's own list, optional.

**Shared by the person**
- Name, **profile photo** (one face in every Service), phone, email, sign-in.
- **My week:** availability, days off, time zone, buffers. It is one calendar, but **each block of hours can be limited to chosen Services** (for example "only Osteopathy, 12:00 to 17:00" on most days and "only Physiotherapy" on Monday). **Each block lists its Services explicitly** (for example "Osteopathy" or "Osteopathy, Physiotherapy"); there is no "all" wildcard. New blocks pre-select the person's current Services, with a "select all" shortcut. A Service joined later is never added to existing blocks automatically, the same rule as offerings. The picker appears only with two or more Services. A Service's public profile shows only the blocks that include it. Existing hours become blocks limited to their own Service, so nothing changes for anyone today. Days off can be limited the same way.
- **My places:** locations. A place is **its own record**, owned by the person for now, so a Shared location (several people, several Services) can add members later without moving data again.
- **My offerings:** one list, each offering tagged with the Services it is offered under. **Several tags allowed**, and the tag picker appears only once the person has two or more Services. A price change updates every Service the offering is under; a different price means a copy.

**Owned by each Service profile**
- Public link and visibility, practice name, bio (prefilled from the first profile), studying and practicing, specialization, credentials, contact, years in practice.
- **Booking rules:** appointment approval, phone verification, minimum notice, maximum advance, daily cap. The cap counts each Service's own bookings.
- Page content, articles, events, Insights, the profile approval bar.
- **Never shared across Services:** clients and their notes, appointment history, reviews, analytics, payments, community chat.

**Rules across Services**
- **Blocks for different Services may overlap; the first booking wins.** If Monday 12 to 17 is offered to two Services, whichever books first takes the time and it disappears from the other.
- **One person, one moment.** A booking in any Service blocks that time in the others. Other Services see "not available", never details.
- **The Service is the anchor.** Slots are derived from the Service outward: the Service, then the offerings that list it, then the places those offerings are enabled at, then the blocks of hours that list that Service at those places. Neither an offering nor a block decides which Services exist; each simply lists the Services it is for.
- **Offerings are not copied automatically** when someone joins a second Service. The new Service starts with only its default offering; the person ticks "also offer under" for each one they want to share.
- **Offerings are created by the provider,** as today. The Service's admin sets only the default offering.
- **Social links, testimonials and video testimonials all get settings editors.** Onboarding was the only place they were ever entered, and the user wants all three kept. Video testimonials are not shown on any public page today, so **they will also be shown on the public profile** next to written testimonials.
- **An account with an unverified email can do everything except change its email.** It can edit, be reviewed, go live and take bookings; a banner keeps asking.
- **The community chat group lives inside the Inbox**, next to one-to-one conversations. It is hidden for a profile that is still pending.
- **The tab bar is Appointments, Clients, Inbox and Settings.** No Home tab, and no Payments tab until it works.
- **The workspace page is removed.** The profile % bar and approval status show at the top of Settings only.
- **Sign out, feedback and Sponsor the platform sit at the bottom of Account Settings.** System Settings stays its own section.
- **The Service switcher sits at the top of Settings** and appears only with two or more spaces. The Shared locations plan extends this same switcher.
- **Email is verified with a MSG91 email OTP** through the same widget as phone (decided with the user: it is already configured for email). Code today only passes phone numbers to it. Plain emails, such as telling the old address about a change, still need a sender; MSG91 email first, Cloudflare Email Sending after it leaves beta.
- **Changing email:** the new address is verified first. The old one keeps working for sign-in until the new one is confirmed, and the old address is told about the change.
- **The practice setting list is per Service,** edited by that Service's admin and seeded from today's seven options (solo private practice, single-location clinic, multi-location clinic or group, shared or co-working health space, hospital or medical centre, academic or research institution, other). The stage-of-training list stays fixed.
- **The Activity log shows booking requests and changes** (new requests, confirmations, cancellations, reschedules), under Insights, and appears once there is something to show.
- **Specialization:** several can be chosen from the Service's own list, plus a free "other". The Service's admin seeds osteopathy's list before launch.
- **"Clinic or group" means a Shared location only**, with no organisation above it.
- **Vocabulary:** an Offering is not a "service"; "Service" is only the vertical (recorded in `CONTEXT.md`).

### Built for clinics and groups (settled 2026-10-03)

- **"Clinic or group" means a Shared location**, as already specified in the Shared locations and team booking map: a place managed jointly by several providers, with admins and members, Team booking, and a Group workspace. That map is currently an uncommitted folder in the main checkout; the glossary carries its terms. Nothing sits above a Shared location; chains and owner entities were ruled out there, and stay out here.
- **Solo is not a special case.** A personal place and a Shared location are the same record with a different owner: a person, or a group with no person owner. The launch is narrowed to single individuals; the model is not.
- **What this changes in our design, so groups are additive later**
  1. A place's owner is the **person**, not a Service profile, and the owner can later be a group.
  2. Schedule windows belong to the **person and a place** (plus an optional Service limit), not to a Service profile. Members of a Shared location author their own windows there, bounded by the group's opening hours; one person, one moment still holds.
  3. **Membership stays with the Service provider profile**, as the Shared locations plan has it. A group's Team pool stays scoped to one Service, so the boundary holds, and a person can be a member for one Service and not another.
  4. **Offerings:** personal offerings are the person's, tagged with Services (settled above). A group's Offering catalog belongs to the place and members opt in. The two coexist.
  5. **One switcher.** The person's own spaces (one per Service profile) first, then Group workspaces, as in the Shared locations plan. The existing switcher is extended; no second one is added.
  6. **Privacy:** other members see only "busy" for a person's bookings unless they opt in, the same rule used across Services.
- **Progressive reveal.** Group controls, members and admins appear only once a group exists, like the Service tag picker.
- **Vocabulary.** The glossary calls it a **Shared location** and avoids clinic, team, branch and chain; the interface may say "group". The glossary already uses "application" for asking to join a Shared location, so the Service-level decision is **Profile approval**, not "application".

### Still open (the tickets)
Remaining: the handoff acceptance ticket.

### Verified evidence (2026-10-03, do not re-survey)

| Finding | Measurement |
|---|---|
| Nobody holds two profiles yet | **0** of 24 people have 2 or more Service provider profiles |
| Booking only checks its own profile | The double-booking and daily-cap checks read only that profile's appointments; nothing looks at the person's other profiles |
| Hours and places are per profile today | Locations and weekly hours are keyed to one Service provider profile |
| Offerings are per profile today | Offerings are keyed to one profile, and enabled per place through a separate link |
| Specializations are half built | Admins can define a list per Service (physiotherapy 3, acupuncture 3, craniosacral 3, naturopathy 4, osteopathy 0, Kaal Gyan 0), but **no provider-side screen reads or writes the choice**: 0 selections, and 1 provider typed a free-text one |
| No email can be sent | No email provider and no email verification is configured; the admin's email shows unverified. Phone verification already works |
| Old status maps cleanly | Of 24 providers: 3 studying and practicing, 2 studying, 6 practicing (5 solo, 1 clinic), 13 blank |
| Removals are small | 2 providers have a booking link, 2 have a Google Maps link |

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Decide What Profile Approval Waits For](tickets/01-what-profile-approval-waits-for.md): one bar with three stages; must-haves are name, photo, place and hours; the % is mostly must-haves with extras filling to 100; a pending profile is owner-only; rejection means edit and resubmit; the home screen shows the bar and status.

- [Settle the Small Calls](tickets/02-the-small-calls.md): photo is shared; the practice setting list is per Service and admin-edited; specialization is several plus a free other; the Activity log shows booking requests and changes; social links, testimonials and video testimonials all get editors, and video is shown publicly.

- [Decide How Providers Reach Everything](tickets/05-how-providers-reach-everything.md): four tabs (Appointments, Clients, Inbox, Settings); workspace page removed; chat group inside the Inbox; switcher at the top of Settings; leftovers in Account Settings; dead tab code removed.

- [Decide When Email Is Verified](tickets/03-when-email-is-verified.md): after sign-up with a banner; unverified accounts can do everything except change email; new address verified first; sent through MSG91.

- [Define Handoff Acceptance](tickets/04-handoff-acceptance.md): six slices in a stated order, a runnable check per slice, a silent migration of the 24 providers, non-goals listed, the decide board removed.

## Not yet specified

- **What the % counts beyond the must-haves,** the pending profile's visibility, and rejection. Ticket 01.
- **Adding a second Service.** Where "Add another Service" lives, and how a second profile starts already partly complete (name, week, places and offerings are shared). Today only new sign-ups can pick a Service.
- **Which place feeds a Service's directory listing.** Defaulting to the first place is assumed; a person with places in two cities has to appear under one.
- **Buffers across Services.** Whether a buffer after one Service's appointment protects the next slot in another is assumed yes and not yet specified.
- **Invitations and sign-up.** The Shared locations plan invites an existing provider profile. Whether an invitation can also carry someone through sign-up (invited by email, no account yet) is not specified.
- **Rebuilding the temporary `/decide` board** to this shape. It currently shows the old form-shortening design.

## Out of scope

- **Building any of it.** The implementation map builds, after ticket 04 defines what it receives.
- **Booking-rule overrides per Service, and a daily cap shared across Services.** Both are additive later; not decided here.
- **The Shared location feature itself** (several people managing one place). This map only keeps the seam for it: places are their own records.
- **Choosing and building an email service.** Ticket 03 decides when email is verified and what it needs; building it is implementation.
- **Changes to what clients see**, beyond the removals and renames above.
