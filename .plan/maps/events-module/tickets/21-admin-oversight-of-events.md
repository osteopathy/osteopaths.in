---
type: grilling
blocked_by: []
---
# Define Platform Admin Oversight of Events

## Question

An Event is public, collects guests' names and phone numbers, and may take money directly to an organizer, yet today a platform admin has no lever over it: the Service linkage decision made an Event independent of its Service's status, and the admin area has audit logging for Services and providers but nothing for Events.

What may a platform admin do to an Event: unlist it, cancel it, delete it, edit its wording, or nothing beyond suspending the lead organizer's profile? What must they record (a required reason, the audit log entry shape) and who sees it (the lead organizer, guests on the Event banner)? What happens to Registrations and money when an admin cancels a paid Event (the refund-owed rules apply, but the organizer may be unreachable)? Can a member of the public report an Event, and where does a report land? What happens to an Event when its lead's provider profile is suspended or deactivated (the lifecycle decision has a succession rule for a deactivated lead; a suspended one is different)? Does an admin see attendee data, or only the Event and its counts?

## Done when

There is a list of admin powers over an Event and what each requires, a rule for what is recorded and shown, a rule for what happens to Registrations and money on an admin action, a decision on public reporting, and a rule for a suspended or deactivated lead.

## Answer

**Admin powers.** A platform admin may **unlist** an Event and **cancel** an Event, and nothing more. They cannot delete an Event, edit its wording, or change its team, price or registrations. You chose the two lightest levers on purpose: an admin can take a doubtful Event out of view, or stop it, but never puts words on an organizer's page. Each action needs a typed reason and writes an audit entry.

**Unlisting.** An admin unlist takes the Event off every profile, the `/events` list and search, exactly like an Unlisted event, and the page stays reachable by link. It is a separate flag from the organizer's own listing switch (derived), so the organizer's setting is never overwritten and the admin's action shows as its own thing. Only an admin can reverse it (**relist**); the organizer cannot relist it themselves. The lead organizer and co-organizers see "Unlisted by the platform" with the reason on their Event screen and in their activity feed.

**Cancelling.** An admin cancel has the same effect as the lead's, and is equally final: every active Registration is cancelled, refunds are flagged as owed in full, the places are freed. The public page and every guest's page read **"Cancelled by the platform"**; the admin's reason is shown to organizers only, because it may concern suspected fraud, and the admin may add a separate optional message for guests (derived). Nothing is sent to anyone.

**Money.** The platform still holds no money, so an admin cancel does the same as any cancel: refunds are flagged owed, and each guest's page says the platform cancelled the Event and to contact the organizer. An admin sees a **list of owed refunds** for that Event (person's name, party size and amount, no phone or email; derived), and may mark one refunded only when the organizer has confirmed it, with a note saying so. Payment instructions stay on the page as they are.

**What an admin sees.** The Event's details, its team, its status, and counts (Registrations by status, places held, payments by state), plus the owed-refund list above. **Not** attendee names and contact details, notes, or check-in data (derived, least privilege).

**A suspended or deactivated lead.** While the lead's provider profile is not active (pending, inactive or suspended), their Events are **unlisted and paused**: not shown on profiles or lists, and registering is closed. Existing Registrations, the page and the guests' pages stay as they are. This is derived from the profile's status when read, so it lifts by itself when the profile is active again, and nothing is stored to go stale. The existing succession rule still applies: if the lead's profile is deactivated, any co-organizer in the Event's Service may claim the lead role. A Service's own status still never affects its Events.

**Deleting a User account.** The admin's delete is **refused while that person leads an Event that is published or postponed and has not ended**, or leads any Event with a refund still owed. The admin must first cancel the Event or have the lead role handed over. (Derived from your choice, which said the Events stay and a handover is needed.) What remains for a deleted lead: their draft Events go with them (they have no Registrations); their ended and cancelled Events stay, marked "organizer no longer on the platform"; and a Certificate keeps a snapshot of its issuer's name, so it stays verifiable.

**Public reports.** The Event page has a **"Report this event"** link: a short reason from a fixed list plus optional details and an optional contact. Reports queue in the admin area with the status `open`, `dismissed` or `actioned` (linked to the admin action taken), rate limited per network address and Event like registration is, and no email is sent. The reporter is never shown to organizers. A report changes nothing by itself. Reports are for public Events: no link on a draft or cancelled Event.

**Audit.** Every admin Event action (unlist, relist, cancel, marking a refund on the organizer's confirmation, dismissing or actioning a report) writes an entry with the admin, the Event, the action, the reason, the status before and after, and the time. It is kept in its own table, not the Service audit table (which requires a Service), and is not foreign-keyed to the Event or User, so the trail survives a deletion, following the Service audit table's pattern.

**Where it lives.** An admin Events area beside Services and Users: a list filterable by status, listed or unlisted, and open reports; an Event page with the counts, actions and audit trail. Access uses the existing admin check.

**Consequences for other tickets.**
- Event lifecycle: "cancelled" now has a second possible actor (an admin) and the banner text differs by actor; cancel remains final.
- Service linkage: an Event's visibility now also depends on the lead's profile status and an admin's unlist, but never on the Service's status.
- Co-organizers and speakers: a suspended lead pauses and unlists Events; user deletion is refused in the cases above; Certificate issuer names are snapshotted.
- Guest self-service and notifications: the guest's page shows the platform-cancelled banner; the organizers' activity feed gets "unlisted by the platform" and "cancelled by the platform" items.
- Schema changes: an `admin_unlisted_at`, `admin_unlisted_by` and `admin_unlist_reason` on the Event, a cancelled-by marker of `platform` (also `event_registration.cancelled_by`), an `event_admin_audit_log` table (admin, Event, action, reason, before and after, time, no foreign keys), an `event_report` table (Event, reason, details, contact, status, resolved by and time, resolution note), a snapshot of the issuer's name on the Certificate, and the activity feed types above.
