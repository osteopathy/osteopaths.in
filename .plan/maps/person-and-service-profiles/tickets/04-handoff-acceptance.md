---
type: grilling
blocked_by: [01, 02, 03, 05]
claimed_by:
---
# Define Handoff Acceptance for the Implementation Map

## Question

The design is mostly settled in this map's Notes. What remains is turning it into work an implementation map can build without reinterpreting it, in an order that never leaves the product half-working.

**Revised 2026-10-03: hours, places, offerings, buffers and time zone stay on each Service profile, so slice 1 below is dropped and the answer is rewritten.** The slices, as they appeared before the revision: These are the candidates; this ticket confirms the slicing and the order.
1. **Move the shared things to the person:** weekly hours and days off as one calendar of blocks, each listing its Services explicitly with no "all" wildcard (existing rows become blocks listing their own Service, so behaviour is unchanged, and a Service joined later is not added to existing blocks), plus time zone and buffers; places as their own records owned by the person; offerings as one list with Service tags (several allowed, picker shown only with two or more Services). Re-key existing data; all 24 providers have one profile, so it is a plain move. Places must be their own records so a Shared location can add members later: the owner is the person now and must be able to be a group later (no person owner), and Schedule windows are keyed to the person and a place, not to a Service profile. Membership stays with the Service provider profile, as the Shared locations plan has it.
2. **The cross-Service booking check:** one person, one moment. A booking in any Service blocks the others, which see only "not available". Needed even though no one has two profiles yet.
3. **Profile fields:** common name and photo; bio per Service, prefilled; the studying and practicing questions replacing status, role, practice model and patient groups (existing values map cleanly); the specialization picker backed by each Service's list.
4. **Sign-up replaces onboarding:** a sign-in page with verified phone and email; a pending profile created on joining a Service; the % bar and approval status on settings; retiring the application record and the onboarding route; and a state for a rejected profile, since the profile status list has no rejected value.
5. **The settings restructure:** shared sections shown once, Service sections under a Service switcher; the renames (Activity log under Insights, System Settings); the removals (Google Maps link, external booking link); Account settings; the Offerings wording.
6. **Defaults carried over:** each Service's admin sets its default offering (name, duration, price) with the fallback of "<Service name> Consultation"; credential documents shown to reviewers.

**To decide**
- **Order and independence.** Which slices can go first alone. The renames and removals are independent and small; moving shared data (1) must come before the settings restructure (5); sign-up (4) depends on the profile being able to exist pending. State the dependency order and what can be built in parallel.
- **Migration.** What happens to the 24 existing providers, to pending or in-review applications under the old form, and to browsers holding a draft of the old form. Existing providers with a booking link move to built-in booking; say how they are told.
- **Acceptance checks.** For each slice, a check someone can run: that a booking in one Service removes the slot from another; that a place can be reused by a second Service; that a person with one Service sees no tag picker; that every old setting still has exactly one place to be edited.
- **Seams for groups.** A check that the shared records could take a group owner without another migration: a place can exist with no person owner, and a person's windows at a place are readable by whichever member profiles are attached to it. A shape check only; no group screens.
- **Non-goals.** What the implementation must not do, for example per-Service overrides of booking rules, a daily cap shared across Services, or building the Shared location feature itself (members, admins, Team booking, Location account).
- **Anything still open.** Record where each remaining item from the Not yet specified list is settled.

## Done when

The slices are named, in order, with which can run in parallel. Each slice has a runnable acceptance check. The migration of existing providers, in-flight applications and old drafts is decided. The non-goals are listed. The temporary decision board's fate is stated: rebuilt to this shape or removed.

## Answer

Decided with the user on 2026-10-03 and revised the same day: hours, places, offerings, buffers and time zone stay on each Service profile (overlap is allowed, first booking wins). **No shared data moves.**

**Order**
- **First, independent and small, parallel with everything:** the renames and removals (Activity log under Insights, System Settings, Google Maps link, external booking link), removing the dead tab code, and the admin settings for the default offering, the practice setting list and specialization lists.
- **Slice 1, the cross-Service booking check:** one person, one moment, across that person's Service profiles. Needed even though no one has two profiles yet.
- **Slice 2, profile fields:** name and photo common; bio per Service, prefilled; studying and practicing replacing status, role, practice model and patient groups; the specialization picker; editors for social links, testimonials and video testimonials, with video shown publicly. Needs the admin lists above.
- **Slice 3, sign-up replaces onboarding:** verified phone and email (MSG91 OTP for both), a pending profile on joining a Service, the % bar and approval status, a rejected state, retiring the application record and the onboarding route. Needs slice 2's pending profile; email OTP wiring runs in parallel.
- **Slice 4, the settings restructure and the four-tab bar:** the approval bar first, the Service switcher at the top, Account Settings. After slices 2 and 3.
- **Slice 5, defaults carried over:** default offering and credential documents shown to reviewers. Folds into slice 3's approval.

**Acceptance checks**
1. A booking in one Service blocks that time in the other Service's slots, which shows only "not available"; two overlapping Services both offer it until one is booked.
2. A person who joins a second Service starts with only its default offering and sets up hours and places for it; nothing is copied unasked.
3. Every old setting has exactly one place to edit it, checked against the field-consumer asset.
4. A new sign-up with verified phone creates a pending profile visible only to its owner; a rejected one can be edited and resubmitted.
5. The % bar reaches 100% only with the must-haves (place, weekly hours, profile photo) plus the extras, and approval waits only on the must-haves.
6. A person with one Service sees no Service switcher; with two, it appears at the top of Settings.

**Migration**
- Nothing is re-keyed. The 24 providers keep their hours, places and offerings on their one profile.
- The two with an external booking link move to built-in booking and get a one-time in-app notice. Google Maps links are dropped.
- Pending or in-review applications under the old form convert to pending profiles with their values mapped; none is lost.
- A browser holding a draft of the old form discards it and starts at sign-in.

**Seams for groups:** the Shared locations plan keeps membership on the Service provider profile, and a profile's places and windows are already its own. The implementation map confirms, as a shape check only, that a Shared location can add a group owner to a place without reshaping this design.

**Non-goals**
- Sharing hours, places or offerings across Services, or tagging them with Services.
- Per-Service overrides of booking rules, or a daily cap shared across Services.
- Building the Shared location feature (members, admins, Team booking, Location account).
- A per-Service photo override, or a second workspace switcher.
- Email sending beyond verification codes; the old-address notice on a changed email is left out of the first release unless MSG91 email sending is set up.

**The decide board:** removed.
