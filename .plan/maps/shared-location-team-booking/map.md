# Shared Locations and Team Booking

## Destination

A decision-complete specification for **Shared locations**: a place managed jointly by several service providers, run like a group with admins and members, where a client can make a **Team booking** that any eligible member can fulfil (pooled availability, auto-assigned), payment goes to a **Location account** with configurable **Member splits**, and the group's management is audited — explicit enough for an implementation map to build without further judgment calls.

## Notes

- **The consolidated specification is [spec.md](./spec.md)**: settled decisions, data model, rules, open questions and implementation order in one place. Read it first; tickets hold the detail and the reasoning.
- Domain: Shared locations, Practice locations, Schedule windows, Offerings, Appointments and Booking requests, payments and payouts. Consult `CONTEXT.md` (see "Shared locations and team booking"; canonical terms **Shared location**, **Location admin**, **Team booking**, **Team pool**, **Offering catalog**, **Location account**, **Member split**, **Working arrangement**, **Working agreement**). "Team" alone is taken by the hidden per-Service admin scope; it is only used in **Team booking** and **Team pool**, never for the Shared location itself.
- In the provider app, a Shared location has a **Group workspace**, listed in the workspace switcher after the provider's own **Personal workspaces**.
- Vocabulary follows a WhatsApp group: a Shared location has a name and purpose, **admins** and **members**, people join by **invitation** or by asking to join (an **application** an admin approves), members can **leave** or be **removed**. See the mapping table in the spec.
- This map records decisions only; implementation is a later `shared-location-team-booking-impl` map.
- Inherited constraints: [Multi-Location Appointment Offerings](../multi-location-appointment-offerings/map.md) (Schedule windows are per provider and per Practice location; Appointment location snapshot on terminal status), [Appointment Booking Policies](../appointment-booking-policies/map.md) (overlap prevention, notice, daily cap), [Payment Settings Specification](../payment-settings/map.md) and [Razorpay Route v1 Implementation](../payment-integration-verification-impl/map.md) (Route v1 today: one INR provider account, full Offering price transferred to the provider, no platform commission, full refunds only), [Platform Admin Console Specification](../platform-admin-console/map.md) (audit every mutation), and [Multi-Service Platform Implementation](../multi-service-platform-impl/map.md) (one Service's providers are interchangeable only within that Service; routing already resolves one top-level dynamic segment as a Service slug or a username).
- Facts about today's code: a Practice location is owned by exactly one provider (`serviceProviderId`, cascade delete); `weekly_hours` and Appointments are per provider; nothing checks that two providers aren't at the same place at once; Offerings are per-provider rows with their own price and duration.
- **Settled while charting** (decided with the product owner; not tickets, do not reopen):
  - **The unit is the Shared location itself plus its group.** A place, one or more admins, and members. Its purpose is to run that one place; its output is the Appointments and money the place produces. It works fully on its own. Anything that groups several Shared locations together is out of scope.
  - Membership is by invitation, or by a provider's application that a Location admin approves.
  - What a member may do outside a Shared location is set by a per-member **Working agreement** carrying a **Working arrangement**: *one-location* (this Shared location only), *individual* (this Shared location plus their own independent practice), or *multi-location* (this Shared location, independent practice, and other Shared locations). The levels are nested. The agreement is unique to each provider, is sent with the invitation, and a Location admin can overwrite it later. It binds the provider profile only, never the person's other profiles. There is no location-wide default.
  - A client can make a Team booking at a Shared location ("any available provider there") or book a specific member at it. The client picks the location first, so the **Team pool** is the eligible members working at that location, scoped to Service plus Offering.
  - Optimization means **pooled availability only**: a Team booking shows a slot when any eligible member is free.
  - A Shared location may mix Services.
  - Offerings for pooling come from the location's **Offering catalog**, which members opt into (uniform duration and price); personal Offerings stay per provider.
  - Members author their own Schedule windows at the Shared location, bounded by its opening hours.
  - How a Team booking is assigned is a per-location **Assignment mode**, set by a Location admin: *auto* (the least-loaded pool member that day), *round-robin* ("robin-hood" as first written; read as round-robin, unconfirmed), or *manual* (the booking waits in the group's **Unassigned** list until an admin assigns it or an eligible member claims it). The member's own approval mode then applies. On decline or timeout an auto or round-robin booking moves to the next member, and a booking with nobody left joins the Unassigned list. Once assigned, the Appointment belongs to exactly one provider.
  - Every booking at a Shared location pays its **Location account**; the platform tracks and pays out **configurable Member splits**. Bookings at a provider's personal locations still pay that provider. This is the *intent*; how the money physically reaches the Location account and each member is open in the money-model ticket, because Razorpay documents no payout from a linked account's balance.
  - Location admins see appointment details and the client's name (not clinical notes or inbox threads), with client disclosure at booking and an audit log of admin views.
  - A Shared location's public page lives at the static prefix `/location/{slug}`.
  - **The Group workspace** works like a Personal workspace but combined: the members list with each member's role, the group's Appointments (assigned and unassigned), and shared events and articles.
  - **Privacy is per member, private by default.** Other members see only "busy" blocks for a member's Appointments until that member opts in to sharing details. Location admins are unaffected: they still see appointment details and client names under the disclosed, audited rule.
  - **Sharing events and articles:** a member shares their own, with attribution, and can unshare it. Ownership does not change; group-owned content is not part of this.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Define the Shared location data model and its place among existing structures](./tickets/01-shared-location-data-model.md) — Members are provider profiles and Location admins are Users; new tables for locations, membership and admins, with the organization plugin not used (a Shared location is not a plugin team); the Shared location is a Practice location with a null provider owner plus a 1:1 companion row; the Working agreement is current terms plus append-only versions and binds the profile only; the Offering catalog is a template that creates linked per-provider Offerings.
- [Research Razorpay Route support for a Location account and Member splits](./tickets/04-razorpay-location-account-and-splits.md) — A Location account can be a linked account and one payment can carry several transfers (even after capture), but Razorpay documents no payout of members from a linked account's balance, refunds come from the platform balance, each transfer costs 0.25% plus GST, and Route needs the platform above INR 40 lakh turnover; today's code is single-payee throughout.
- [Define pooled availability and slot computation](./tickets/02-pooled-availability.md) — Location's time zone rules a Team booking; opening hours clip member windows at read time; busy comes from real Appointments plus the member's own policy; one 15-minute location grid; Appointments are the single source of truth with next-member retry; client sees times only; catalog edits keep booked Appointments and flag clashes.

## Not yet specified

- **Communications.** Whether a client's conversation is with the Shared location or the treating provider, and how notifications route on a Team booking (assigned member, Location admin, both). Depends on how the lifecycle and visibility tickets land. <clears-with: 03>
- **Reporting.** Occupancy, throughput and money reports for Location admins, beyond the audit log. Shape depends on the money model. <clears-with: 05>
- **Tax and invoicing.** Whether receipts and any GST invoice come from the Shared location or the provider once the Location account is the payee. <clears-with: 05>

## Out of scope

- [Define the Entity: structure, nesting, authority and attachment](./tickets/10-entity-structure-and-authority.md) — an owner above Shared locations (common name, cross-location roles, financial KYC held once). Ruled out when the effort was narrowed to Shared locations only.
- [Define provider transfer and the approval workflow across an Entity's locations](./tickets/11-entity-level-provider-operations.md) — moving providers between locations under a common owner. Ruled out with the ticket above.
- Room or chair capacity as a constrained resource (two providers cannot occupy one room at once). Ruled out by the product owner for this effort; pooled availability is the only optimization.
- Assignment rules beyond auto (least-loaded), round-robin and manual, such as gap minimization or earliest-available. A later refinement, returns only if the destination is redrawn.
- A Team booking that pools across several locations ("any location"). The client picks the location first.
