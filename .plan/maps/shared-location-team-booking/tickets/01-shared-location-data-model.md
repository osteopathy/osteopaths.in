---
type: grilling
blocked_by: []
undermined_by: []
assets: []
---

# Define the Shared location data model and its place among existing structures

## Question

How is a **Shared location** represented: the place itself plus its management group of Location admins and members, with no organization or chain above it? And how does it fit beside today's provider-owned Practice locations? Ground this in the schema as it is:

- `organizationTable` (plus `organization_member`, `organization_team`) already exists via the better-auth organization plugin, and every Service already has a *hidden* organization and team used only for admin/verification scope. Should each Shared location's management group be built on those tables under the hood, or on new tables? Either way, how is it kept from being confused with a Service's hidden organization?
- `serviceProviderPracticeLocationTable` has a non-null `serviceProviderId` with cascade delete, and `serviceProviderWeeklyHoursTable` / `serviceProviderAppointmentTable` point at a location id. Is a Shared location a Practice location whose ownership is a management group instead of one provider (so this table gains an owner that is either a provider or the group), or a separate table that Schedule windows and Appointments can also reference? What happens to the location's foreign keys when a member leaves, given that deleting the owning provider cascades the location away today (see also the member-lifecycle ticket)?
- Roles: which roles exist beyond Location admin and member, and does the organization plugin's role model cover them?
- The **Working agreement**: a per-member record carrying the member's Working arrangement (one-location, individual, multi-location), created with the invitation and changeable by a Location admin. Is it attributes on the membership or its own entity? Does it keep versions (what was offered, what was accepted, each later change), since disputes will turn on what a provider agreed to? How can the platform cheaply answer "which Shared locations is this provider in, and under what arrangement" and "does this provider have personal locations", because every enforcement rule in the member-lifecycle ticket depends on those two facts?
- The Offering catalog: where do catalog Offerings live, and how does a member's opt-in relate to `serviceProviderOfferingTable` and `serviceProviderLocationOfferingTable`, which today are per provider?

The settled decisions in this map's Notes fix the behaviour; this ticket picks the shape that carries it.

## Done when

The entities, ownership rules, key relationships, and the roles are stated precisely enough that the availability, booking, money, and membership tickets can each be answered without revisiting the model, including exactly which existing tables change and which stay untouched.

## Answer

**Members and admins are different kinds of thing.** A membership joins one **Service provider profile** to a Shared location, not a User, because Appointments, Schedule windows and Offerings are all per provider profile and a User can hold a separate profile in each Service. A **Location admin** is a **User** with an admin role on the location, independent of membership: a non-provider manager can run the location, and a practising owner is both an admin (as a User) and a member (as a profile). Only these two roles exist at a location; anything finer (monitor-only, finance-only) is out of scope.

**New tables, not the organization plugin's.** The plugin's `organization_member` is keyed by User, its invitation by email, and its role is free text, so it cannot express profile identity, per-location roles or the Working agreement. Shared locations get their own membership, admin and invitation tables; the plugin, its config, and each Service's hidden organization are untouched. How an admin addresses an invitation to a profile is the invite-flow question in the member-lifecycle ticket.

**The Working agreement** is stored as the current terms on the membership row (so enforcement checks are one lookup) plus **append-only version rows** for every offer, acceptance and change (who, when, the arrangement, the text shown), so "what did they agree to on that date" never has to be reconstructed. A Working arrangement binds the **provider profile only**, never the person's other profiles: each Service profile is already a distinct practice, so a one-location agreement on an osteopathy profile does not stop the same person's physiotherapy profile joining another location. Enforcement therefore looks at one profile's memberships and personal locations.

**The location itself extends the Practice location table.** A Shared location is a Practice location whose `serviceProviderId` is null, with exactly one 1:1 **companion row** holding what a personal location doesn't have: public slug, purpose, time zone, status, the opening-hours rows. Same table and same ids means Schedule windows, offering availability, Appointments and their location snapshots keep pointing where they do today; a member's windows at a Shared location are simply their ordinary weekly-hours rows with that location id. Personal locations are unchanged and still cascade-delete with their provider; a Shared location is never deleted by a member leaving (its lifecycle is the member-lifecycle ticket's). "Exactly one of provider-owned or shared" spans two tables, so it is enforced in the write path and by a test rather than by a single CHECK.

**The Offering catalog is a template.** The location owns catalog Offerings (name, description, duration, price). Opting in creates a normal per-provider Offering, linked back to the catalog Offering through a new nullable column, with price and duration locked to the catalog, plus the existing location-offering availability row. The **Team pool** is therefore just members holding a linked Offering enabled at that location, and booking, payment, snapshot and receipt code that reads the per-provider Offering is untouched. A catalog edit propagates to the linked Offerings; the rules for that (and for already-booked Appointments) are added to the availability ticket.

**The two lookups every enforcement rule needs** are cheap: "which Shared locations is this profile in" is the membership table indexed by profile, and "does it have personal locations" is Practice locations with that `serviceProviderId` set.

**Tables that change:** `service_provider_practice_location` (`service_provider_id` becomes nullable) and `service_provider_offering` (a nullable catalog link). **New (names indicative):** the companion, opening hours, membership, admin, invitation, agreement version, and catalog Offering tables. **Untouched:** weekly hours, Appointments and their snapshots, location-offering availability, and every `organization_*` table and the plugin.

**Excluded, and why:** reusing the organization plugin (identity mismatch), a separate location table (every consumer would handle two kinds of location), Appointments referencing catalog Offerings directly (touches every booking and payment path), binding an arrangement to the whole person (enforcement across Services, and one Service's location would restrict another's), and keeping agreement history only in the audit log (the audit log would become the source of truth for agreements).

**Revisited: the plugin's organization, team and member shape.** Reviewed against the better-auth plugin's own hierarchy (an organization has teams, and teams have members; a team member must already be an organization member; invitations can carry a team id). The decision above stands: the plugin is **not** used for Shared locations, and a Shared location is **not** a plugin team. A team holds only Users and has no roles, so it would be a thin key beside the tables this answer already needs (profile-keyed membership, User admins, agreement versions), and it cannot exist without an organization, which a Shared location must not need. Anything that groups several Shared locations is out of scope, so no owning reference is designed; the companion row can gain a nullable one later without disturbing anything here.
