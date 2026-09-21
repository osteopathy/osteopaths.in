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
