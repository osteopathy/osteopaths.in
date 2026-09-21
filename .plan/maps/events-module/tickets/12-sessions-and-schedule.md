---
type: grilling
blocked_by: [01]
---
# Define Sessions and the Event Schedule

## Question

An Event has a main start and end and may list dated sessions as its agenda. Registration covers the whole Event. Today the schedule uses a date-only input, so no Event has a time of day.

How is time entered (start and end date and time, in the Event's time zone), and how is it shown to a visitor in another time zone? Must sessions fall inside the Event's window? Can a session override the venue or meeting link? What happens when one session is cancelled while the rest go ahead? Who sees the venue address and virtual link, and when (everyone, or only approved Registrants)? Does the Event's main start and end derive from its sessions?

The examples that shaped this map include a 3 to 4 day meditation program, so multi-day events with a session or two each day are a normal case, not an edge. The registration prototype also assumed the exact venue and join link appear only once a registration is approved; this ticket must confirm or change that rule.

## Done when

There is a time-entry and time-zone display rule, a session-validity rule, a cancelled-session rule, and a disclosure rule for venue and meeting link by Registration status.

## Answer

An Event has a date-and-time window in one time zone, an agenda of sessions inside it, a format that decides which details are required, and, for a hybrid Event, an attendance mode the Registrant chooses. The examples that shaped this were a free medical camp, an education workshop and a 3 to 4 day meditation program.

**Time.** The organizer enters a start and end, each with a date and a time (today's form takes dates only, so no Event has a time of day), in a single IANA time zone chosen from a list, defaulting to the organizer's own. Visitors see the time with its zone label and also in their own local time, so a virtual Event is unambiguous.

**The event window and its sessions.** The Event's start and end are entered on their own, and every listed session must fall inside them. An Event with no listed sessions is one implicit session equal to its window. Changing the window is refused if it would leave a session outside it, so the organizer moves the sessions first. Republishing a postponed Event needs a new window, and its sessions must fit the new one. A session has a title, an optional description, a start and end, an order, an optional flag (sessions are required by default, and completion counts only required ones), and optional materials. Whether sessions may overlap is not decided here, and nothing in the settled rules depends on it.

**A cancelled session.** An individual session can be marked cancelled with a reason. It shows as cancelled on the page and is left out of completion. Registrations are unchanged and no refunds are triggered; a registrant can still cancel under the normal cutoff rules.

**Format decides what is required.** An in-person Event requires a public address. A virtual Event requires a join link. A hybrid Event requires both. These are checked before publishing.

**Who sees what.** The address is public to everyone, which lets a drop-in camp publish where it is. The join link is shown only once a registration is approved, so a virtual session cannot be joined without registering. This supersedes the registration prototype's assumption that the address was also hidden until approval.

**Hybrid Events.** The Registrant chooses **In person** or **Online** once, at registration, and the whole party attends that way; they then see that mode's details (the address, or the join link once approved). Each mode can have its own price. There is one shared capacity across both modes, so every online registration uses one of the Event's places. That means a small room with a large online audience cannot be expressed in this release; revisit it if that case appears. Other price tiers, such as early bird, are for the paid-registration ticket.

**Sessions can override the venue or link, not the format.** A session may use a different venue or join link (a day at another site, a separate meeting). The Event's format and attendance modes apply to every session, so a program cannot mix formats day by day.

**Consequences for other tickets.**
- Registration prototype: the dialog needs a mode step for a hybrid Event, and the result screen shows the address publicly and the join link once approved; the prototype's "venue shared once you're approved" wording changes for the address.
- Paid registration: a hybrid Event has a price per attendance mode; the price the Registrant is charged records which mode they chose.
- Companions: they attend the same way as the Registrant and cost that mode's price.
- Schema changes: the time zone as an IANA name, a start and end with a time of day, a registration's attendance mode, a price per mode, a check that sessions sit inside the window, and the publish-time checks for the address and link.
- Guest self-service: the private page shows the join link once approved.
- Event types: a free camp may want a public address and no registration; that ticket decides whether registration is required.

**Settled by the edits-after-registrations ticket.** Editing dates, venue or the join link once Registrations exist is a material edit: a warning showing how many Registrations it affects, a required reason, and a public change note. Moving, adding, removing or cancelling a session is material too. Format may only widen to hybrid. Dates, venue, price, format and the join link lock once the first session starts.
