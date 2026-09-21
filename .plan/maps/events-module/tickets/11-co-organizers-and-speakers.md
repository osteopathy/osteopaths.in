---
type: grilling
blocked_by: [01]
---
# Define Co-organizers and Speakers

## Question

An Event can list several organizers with roles (lead organizer, co-organizer, speaker, facilitator, instructor, coordinator). Permissions are by role: lead organizers and co-organizers manage; the other roles are listed only.

How does a provider get added: does the lead organizer pick any provider on the platform, and must the invitee accept? Can an organizer be from a different Service? How are roles changed or removed, and what happens if the lead organizer's profile is deactivated? Who is shown publicly, in what order, and with what per-event bio? Does an Event appear on a co-organizer's or speaker's profile as well as the lead's?

The attendee-management decision also leaves one role question open: whether a `coordinator` may check people in and mark attendance (the door-desk job) or is listed only, since that ticket gave attendee management to lead organizers and co-organizers alone.

The Service linkage decision fixes an Event's Service (the lead organizer's profile's Service) once it is published, and says a Service's status does not affect its Events. So when the lead organizer changes or their profile is deactivated, succession has to keep the Event's Service consistent, and the Event page will show organizers whose profile may be hidden. This ticket must also decide whether the Event page links to an organizer's profile and which profiles list the Event.

## Done when

There is an add-and-accept flow, a role-change and removal rule, a lead-organizer succession rule, and a public display rule, including which profiles show the Event.

## Answer

An Event has a small team with two separate things per person: a **role**, which decides what they can do, and a free **display title**, which is what the page says. The examples that shaped this were a free medical camp, an education workshop and a 3 to 4 day meditation program, where the wording ("Attending physician", "Volunteer", "Meditation teacher") varies far more than the permissions do.

**Roles (permissions).** The lead organizer and co-organizers manage the Event and its attendees. A **coordinator** can check people in and mark attendance only: they see the attendee list and mark people present, but cannot approve, reject, cancel, edit the Event, issue certificates or export. Speakers, facilitators and instructors are only listed. The lead adds a short display title per person, shown on the page.

**Adding people.** Only the lead organizer invites. A provider on the platform, from any Service, gets a pending invitation on their own Events page and accepts or declines; nobody is listed without agreeing. Nothing notifies them (there is no email, and the inbox needs an existing Connection), so the lead tells them outside the platform. An outside speaker who is not on the platform is typed in with a name, title and short bio and listed only, with no access and no acceptance step. As a derived rule, following the guest-of-honour precedent, naming an outside speaker needs the same "they agreed to be named" tick. Lead-only team management follows from the decision that only the lead reshapes the team.

**Managing the team.** Only the lead organizer invites, removes, changes roles, sets display titles and bios, and sets the order. An organizer can leave an Event at any time (the lead must hand over first) and can hide themselves from the public list while staying an organizer with access.

**Lead succession.** The lead role can be handed to a co-organizer whose provider profile is in the Event's Service, which keeps the rule that an Event's Service is its lead's Service. If there is no such co-organizer, the Event can only be cancelled. If the lead can no longer act (their profile is deactivated), any co-organizer in the Event's Service can claim the lead role.

**Where the Event is listed.** On the lead's and each co-organizer's profile, each subject to that person's own listing switch. Speakers, facilitators, instructors and coordinators appear only on the Event page.

**On the Event page.** Organizers are shown by role, then in the lead's order, each with their role, display title and a short per-event bio. A provider's name links to their profile only when that profile is publicly visible; otherwise, and for outside speakers, it is plain text.

**Door staff without accounts.** Camp volunteers who check people in usually have no account and are not providers, so they cannot hold the coordinator role. Instead the lead organizer can create a **revocable check-in link** for an Event, which lets anyone holding it mark attendance for that Event only, with no other data and no other actions, and which can be revoked or expires when the Event ends. Its details are a separate ticket.

**Consequences for other tickets.**
- Schema changes: an invitation state on the organizer link (pending, accepted, declined), a display title, a coordinator role's rights, outside speakers as a separate kind of listed person (name, title, bio, agreement record), an ordering, and per-organizer listing that already exists.
- Attendee management: the attendance screen must also serve a coordinator with the check-in-only rights and the check-in link.
- Public event URL: the Event page links to an organizer's profile only when public, so it needs a way to know.
- Event types: a free medical camp, a workshop and a multi-day program differ in more than their team; a new ticket asks whether every Event needs registration and what each type defaults to.

**Settled by the door-staff check-in link ticket.** Only the lead organizer creates, names and revokes check-in links (up to five active per Event). A link shows names, parties and the last four digits of a phone, marks people present, adds named walk-ins and enters the headcount, and cannot approve or do anything else. It works from 24 hours before the first session to 24 hours after the last by default.

**Refined by the admin oversight ticket.** An admin deleting a User account is refused while that person leads a published or postponed Event that has not ended, or any Event with a refund owed; a handover or a cancel comes first. A deleted lead's drafts go with them, their ended and cancelled Events stay marked "organizer no longer on the platform", and a Certificate keeps a snapshot of its issuer's name.
