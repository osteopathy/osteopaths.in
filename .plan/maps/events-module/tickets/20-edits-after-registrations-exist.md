---
type: grilling
blocked_by: []
---
# Define How Edits After Registrations Exist Reach Guests

## Question

Once an Event has Registrations, an organizer may still need to change it: move the date or time, change the venue or join link, raise or lower the price, change the format, cut capacity, add, move or cancel a session. Nothing in the platform can message a guest (no email, SMS or push sender; only the Event banner, each guest's private page, a copyable announcement and a WhatsApp click-to-chat the organizer taps).

Which edits count as **material** (they change what a guest agreed to: the time, the place or link, the price, the format or attendance mode), and which are harmless (the description, the team's display titles, tags)? What must an organizer do to make a material edit (a warning that shows how many Registrations it affects, a required reason, or is it simply blocked and they must postpone or cancel)? How does a guest find out (a "Changed on <date>" note on the Event page and on their own page, with what changed and what it was before)? Do guests get a right to cancel with a full refund whatever the cancel cutoff, when a material edit happens? What happens to an existing price snapshot when the price changes (it must not), to held places when capacity is cut below them (refuse, or only stop new sign-ups), to a hybrid Registration's attendance mode when the format changes, to a Registration's join link and to a check-in link's window when sessions move? Does an edit made after the Event has started or ended get extra limits?

The lifecycle decision already fixes what postponing does (keep Registrations, pause registering, new dates on republishing), and the sessions decision refuses a window change that would strand a session; this ticket covers everything short of postponing.

## Done when

There is a classification of edits (material or not), a rule for what an organizer must do for a material edit, a rule for how guests are told and what rights they gain, and a rule for each edit that touches capacity, price, format or sessions.

## Answer

**When this applies.** From the moment an Event has any active Registration (pending, approved or waitlisted). Before that, and while an Event is a draft, every field is freely editable. Only the lead organizer and co-organizers edit, as already decided.

**Material edits are allowed, with a warning, a reason and a public note.** A material edit is one that changes what a guest agreed to. Four kinds were chosen:
- the start or end date or time, including any session's time;
- the venue or address, including a session's venue override;
- the price or a registration fee;
- the join link.

Also material (derived, because the agenda or completion changes): adding or removing a session, changing whether a session is required, and cancelling a session. Everything else is a **quiet edit** with no warning and no note: the description, tags, images, the team's display titles, the Event contact, the payment instructions, and settings that only govern future actions (see below).

To make a material edit the organizer sees a warning stating how many active Registrations it affects, and must type a reason. The edit is then saved together with a **change note**.

**The change note.** Every material edit adds an entry, shown newest first on the Event page and on every guest's own page until the Event ends: the date, the field, what it was, what it is now, and the organizer's reason (the reason is shown because a guest needs it; derived). For the join link the public page says only "The join link was changed" and never shows a link; an approved guest's own page simply shows the current one. The organizer also gets a ready-written announcement to copy, in the same way as for a cancellation or postponement. Nothing is sent to anyone.

**Guest rights: nothing new.** You chose that a material edit gives guests no extra right. The normal self-cancel cutoff and the refund matrix still apply, so a guest whose Event moved cannot cancel after the cutoff on their own. The organizer can still cancel any Registration on the guest's behalf, and that is refunded in full. **A tension worth knowing:** the approach option described a guest's right to cancel with a full refund, but the guest-rights answer was "nothing new", and the explicit answer is what is recorded. If a paid guest's Event is moved, they are left to ask the organizer; revisit this if that proves unfair in use.

**Price and fee.** A change affects new sign-ups only. Every existing Registration, including one that has not paid yet, keeps the price and fee it was snapshotted at. The note tells guests the price changed for new sign-ups.

**Capacity.** Raising it is a quiet edit and triggers waitlist promotion under the Event's promotion setting. Lowering it below the places already held shows a **prompt** (not a refusal): it names how many places are over (60 held and a new limit of 40 is 20 over) and lists the latest Registrations that would fit the new limit out, the organizer choosing per party:
- **move to the waitlist** (only for a free or unpaid Registration), or
- **cancel with a full refund** (the normal organizer-cancels rule).

The organizer can also back out. Nothing is done until they confirm. Derived rules: a Registration that has already paid cannot be waitlisted (only cancelled and refunded), moved parties keep their original registration time so they are first in line, and each affected guest sees the reason on their own page. Approved to waitlisted is a new transition in the registration lifecycle.

**Format.** After Registrations exist the format can only widen to hybrid: an in-person or virtual Event may become hybrid (existing Registrations keep their attendance mode and price; new ones choose either, with a price per mode). Every other format change is locked; the organizer postpones or cancels instead.

**Sessions.** Moving a session that has Registrations is a material edit and follows the rules above. A check-in link's window follows the sessions automatically, since it is stored as hours before and after them. The window rule stands: a change that would strand a session outside the Event window is refused until the sessions are moved.

**Postponing and republishing.** Republishing with new dates writes a "Rescheduled" note showing the old and new dates and the postponement reason, so the same list carries it.

**Settings that only govern future actions (derived).** Changing the approval mode, the waitlist setting, the Companions switch, the registration deadline or the cancel cutoff is a quiet edit that applies from then on. It never changes an existing Registration's status. Turning Companions off keeps the Companions already registered.

**After the Event has started.** Once the first session starts, dates, venue, price, format and the join link are **locked** for the rest of the Event; only quiet edits, correcting a session that has not started, cancelling a session, and attendance remain. Once the Event has ended, it is read-only apart from attendance, Certificates and marking refunds.

**Consequences for other tickets.**
- Event lifecycle and sessions and schedule: this settles "editing dates, venue or price after Registrations exist", which both left open.
- Registration lifecycle: a new transition from approved or pending to waitlisted, used only by the capacity prompt, with a reason the guest sees.
- Guest self-service: the guest's page shows the change notes and, on a moved-to-waitlist Registration, the reason.
- Notifications: an edit announcement joins the cancellation and postponement announcements.
- Schema changes: a change-note record per material edit (Event, who, when, the field, the old and new values, the reason, and whether it may appear publicly), stored apart from the organizer-only action log because guests read it.
