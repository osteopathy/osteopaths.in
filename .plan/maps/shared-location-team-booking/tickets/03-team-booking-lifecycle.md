---
type: grilling
blocked_by: [01, 02]
undermined_by: [05]
assets: []
---

# Define the Team booking lifecycle and assignment

## Question

How does a Team booking move from client request to a confirmed Appointment with one provider? Settled: a Location admin sets a per-location **Assignment mode** (*auto*: least-loaded pool member that day; *round-robin*; *manual*, where the booking waits in the group's **Unassigned** list until an admin assigns it or an eligible member claims it); the assigned member's approval mode then applies; on decline or timeout an auto or round-robin booking moves to the next member, and one with nobody left joins the Unassigned list. Decide the parts around it:

- The three modes precisely. "Robin-hood" was the word first used for the middle mode; it is read here as round-robin, so confirm that with the product owner. For round-robin: what the rotation pointer is, whether a decline or a skipped unavailable member advances it, and how it stays fair as members join and leave. Can the mode be changed while bookings are in flight, and what happens to them?
- Where an unassigned booking lives. An Appointment always belongs to one provider (its provider column is not nullable), so an Unassigned booking needs a home before assignment: a separate Team booking request record that becomes an Appointment when a member is assigned, or a nullable provider on the Appointment. The first leaves every existing Appointment consumer untouched, the second changes all of them; decide which, and how the request relates to the client's slot hold and payment.
- The Unassigned list: who can see it (every pool member, or only admins), who may claim (any eligible member, first wins), who may assign (admin, or a claiming member only), and whether an unassigned booking expires and what the client is told and when. How this list relates to a booking that ran out of members in auto mode.

- The state machine: how it fits the existing unified Appointment `status` (`pending`, `confirmed`, ...) and the existing Booking request concept. Is there a "requested but reassigning" state, or is each reassignment a fresh assignment on the same request?
- The timeout: who sets it, whether it can differ by approval mode, and what reassignment does to the client's slot hold.
- What happens when no pool member remains: how the client is told and what alternatives are offered.
- Concurrency: two clients contending for the last pooled slot, and two requests choosing the same least-loaded member. How the assignment is made race-safe given the existing overlap prevention.
- "Least-loaded that day" precisely: what counts as load, and the tie-break.
- Notifications to the client, the assigned member, and admins, and how the existing appointment impact alerts apply when an assignment changes.

Payment timing on reassignment is decided by the money ticket, which may change what a decline or reassignment costs, so keep the payment step abstract here.

## Done when

The lifecycle, every transition and its trigger, the failure and exhaustion paths, and the concurrency guarantees are stated so the states can be implemented and tested without further judgment calls.
