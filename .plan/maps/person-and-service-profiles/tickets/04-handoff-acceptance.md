---
type: grilling
blocked_by: [01, 02, 03, 05]
claimed_by:
---
# Define Handoff Acceptance for the Implementation Map

## Question

The design is mostly settled in this map's Notes. What remains is turning it into work an implementation map can build without reinterpreting it, in an order that never leaves the product half-working.

**The slices, as they appear today.** These are the candidates; this ticket confirms the slicing and the order.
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

Decided with the user on 2026-10-03 (migration: silent move, by the user's "go ahead" on the recommended option).

**Order**
- **First, independent and small, can run in parallel with everything:** the renames and removals (Activity log under Insights, System Settings, Google Maps link, external booking link), removing the dead tab code, and the admin settings for the default offering, the practice setting list and specialization lists.
- **Slice 1, move the shared things to the person** (hours, places, offerings, time zone, buffers). Must precede slices 2 and 5.
- **Slice 2, the cross-Service booking check.** After slice 1.
- **Slice 3, profile fields.** Independent of 1; needs the admin lists above.
- **Slice 4, sign-up replaces onboarding** (verified phone and email, pending profile, % bar and approval status, rejected state, email OTP wiring). Needs slice 3's pending profile; email OTP wiring runs in parallel.
- **Slice 5, the settings restructure and the four-tab bar.** After slices 1 and 3; the % bar from slice 4 slots in at the top.
- **Slice 6, defaults carried over** (default offering, credential documents shown to reviewers). Folds into slice 4's approval.

**Acceptance checks**
1. A booking in one Service removes that time from another, which shows only "not available".
2. A place made once can be picked by a second Service profile.
3. A person with one Service sees no offering tag picker; with two, it appears.
4. Every old setting has exactly one place to edit it, checked against the field-consumer asset.
5. A new sign-up with verified phone creates a pending profile visible only to its owner; a rejected one can be edited and resubmitted.
6. The % bar reaches 100% only with the must-haves (place, weekly hours, profile photo) plus the extras, and approval waits only on the must-haves.
7. Group seam: a place can exist with no person owner, and a person's windows at a place are readable by the member profiles attached to it. A shape check only.

**Migration**
- The 24 providers (each with one profile) are re-keyed silently: existing hours become blocks listing their own Service, places become records owned by the person, offerings become tagged to their Service. Behaviour is unchanged.
- The two with an external booking link move to built-in booking and get a one-time in-app notice. Google Maps links are dropped.
- Pending or in-review applications under the old form convert to pending profiles with their values mapped; none is lost.
- A browser holding a draft of the old form discards it and starts at sign-in; nothing in the draft is needed that the account does not already hold.

**Non-goals**
- Per-Service overrides of booking rules, or a daily cap shared across Services.
- Building the Shared location feature (members, admins, Team booking, Location account).
- A per-Service photo override.
- A second workspace switcher.
- Email sending beyond verification codes; the old-address notice on a changed email is left out of the first release unless MSG91 email sending is set up.

**The decide board:** removed (revert of the temporary board).
