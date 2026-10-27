---
type: grilling
blocked_by: [01]
undermined_by: []
assets: []
---

# Define pooled availability and slot computation

## Question

What exactly makes a slot appear for a Team booking, and how does it interact with individual booking? The behaviour is settled at the level of "a slot shows when any eligible member is free"; the contract is not. Decide:

- Shared location opening hours as an outer bound on member Schedule windows: how are they authored, and what happens to a member's existing windows when the Shared location narrows its hours?
- The pool: members of the same Service who opted into the requested Offering from that Shared location's Offering catalog. How do a member's *other* commitments count as busy: Appointments anywhere (including personal locations and other Shared locations), the daily appointment cap, minimum notice and advance-booking limits from the existing booking policies? Which other commitments can exist at all depends on the member's Working arrangement: a one-location member has none outside this Shared location, an individual member may have personal-location Appointments, and a multi-location member may also have Appointments at other Shared locations. Should the busy calculation trust the arrangement or always inspect real Appointments, and what happens if they disagree?
- Catalog edits: the location's opening hours and time zone live on its companion table, and a catalog Offering's price or duration is locked into every linked per-provider Offering. When a catalog edit propagates, what happens to members' existing Schedule windows, slots already offered, and Appointments already booked (reusing the existing offering-change impact alerts)?
- Slot granularity and the single uniform duration from the catalog Offering, versus members whose calendars fall on different grids.
- Time zones: the Shared location's zone versus each provider's own `timezone`.
- A named-provider booking at a Shared location must consume that member's availability so the pool shrinks consistently. Is there any case where the two views can disagree, and what is the tie-break?
- What the client sees for a Team booking: slot times only, or which member they might get.

## Done when

The rules that turn Shared location hours, member windows, existing Appointments and policy limits into the list of bookable Team slots are written as testable statements, including the multi-location and personal-location overlap cases, without choosing an algorithm implementation.

## Answer

Settled with the product owner. Testable rules:

1. **Clock.** A Team booking runs on the Shared location's time zone. Windows at a Shared location are stored as location-local wall times and do not shift if a member's profile `timezone` changes. A member's own zone is used only to convert their commitments elsewhere (personal locations, other Shared locations) to absolute instants.
2. **Opening hours bound windows.** Hours are authored by Location admins on the location's companion row. A slot is offered only inside both the opening hours and a member's window. Narrowing hours does not delete windows: they stay stored and are clipped at read time, and widening restores them. Appointments already booked outside the new hours are kept and flagged through the existing impact alerts, never auto-cancelled. The admin sees a preview of affected windows and Appointments before saving.
3. **Busy.** A pool member is busy when any active Appointment of theirs, at any location, overlaps the slot including their buffers. The calculation always inspects real Appointments and never trusts the Working arrangement; if they disagree, the Appointments win and the discrepancy is logged. The member's own daily cap, minimum notice and maximum advance apply to them in the pool. The location sets no pool-wide policy.
4. **Grid.** One location-wide step of 15 minutes, held on the companion row. A start time is offered when at least one pool member has a free interval of the catalog duration plus their buffers from that start. The duration is the catalog Offering's single uniform duration.
5. **Source of truth.** Named and Team bookings both recompute from the member's Appointments. The booking transaction re-checks the specific member. A Team booking whose chosen member was just taken retries the next free pool member and fails with slot unavailable only when none remain. Slot lists the client sees may be stale; the transaction check is authoritative.
6. **Client view.** A Team booking shows times only. The member is named in the confirmation once assigned. A client wanting a specific member uses the named flow.
7. **Catalog edits.** Booked Appointments keep the price and duration they were booked with. Future slots use the new values at once. Windows are untouched. Appointments that now overlap, for example after a duration increase, are flagged to the assigned member and the admin through the existing offering-change impact alerts; nothing is cancelled automatically.
