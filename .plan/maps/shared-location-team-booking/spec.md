# Shared Locations and Team Booking — Specification

**Status:** working draft. Every section is tagged **[Settled]** (decided with the product owner) or **[Open → ticket NN]** (a decision still to be made; the ticket holds the question). 2 of 11 in-scope tickets are answered. Read this file first; the tickets under `tickets/` hold the reasoning and the open questions.

## 1. Summary

**The problem.** Today every Practice location belongs to exactly one provider, and every Appointment is with one named provider. Providers who work from the same place cannot share it, and a client cannot ask "any available provider there".

**The idea.** A **Shared location** is a place managed jointly by several providers, run like a WhatsApp group: it has a name and purpose, **admins** and **members**, people join by invitation or by asking to join, and members can leave or be removed. Its purpose is to run that one place; its output is the Appointments and money the place produces.

**What it enables.**
- Providers share one place, each keeping their own Schedule windows and approval mode.
- A client can make a **Team booking** ("any available provider at this location") or book a specific member.
- Timing improves through **pooled availability**: a slot shows when *any* eligible member is free, so the location shows more open times than any one person.
- Every booking there pays one **Location account**, with **Member splits** paid onward.
- Admins manage the group with audited visibility.
- Members work from a **Group workspace** beside their Personal workspaces: members and roles, the group's Appointments (assigned and unassigned), and shared events and articles, with privacy each member controls.

**Scope decision.** Only the Shared location. Anything above it that groups several locations (an owner, chain, common name, cross-location roles, held-once KYC) was explored and **ruled out** (tickets 10 and 11). The data model does not prevent adding it later.

## 2. Vocabulary [Settled]

Canonical terms live in `CONTEXT.md` ("Shared locations and team booking"). Words to avoid: *clinic, branch, chain, organization, brand* (none is a product concept here), and *team* on its own (it already means the hidden per-Service admin scope).

| WhatsApp group | Shared location | Notes |
|---|---|---|
| Group | **Shared location** | A Practice location plus its group. |
| Group name / description | Name / **purpose** | Purpose is on the companion row. |
| Admin | **Location admin** | A **User**; need not be a provider. |
| Participant | **Member** | A **Service provider profile**, not a User. |
| Add participant / invite link | **Invitation** | Carries the Working agreement. |
| Join request (admin approves) | **Application** | A provider asks; an admin approves. |
| Leave group | **Leave** | Effects on future Appointments: open → 06. |
| Remove participant | **Remove** | Same. |
| Group settings | Opening hours, Offering catalog, Working agreements | Admin-managed. |
| — | **Team booking / Team pool** | A booking addressed to the location; the eligible members. |
| — | **Location account / Member split** | Where money lands; each member's share. |
| — | **Working arrangement / Working agreement** | What a member may do outside this location; the terms between admin and member. |
| — | **Personal workspace / Group workspace** | A provider's own space in one Service; the combined space of a Shared location. |
| — | **Assignment mode** | Auto, round-robin or manual; set per location by an admin. |
| — | **Unassigned booking** | A Team booking with no member yet; an admin assigns it or an eligible member claims it. |

## 3. Concept model [Settled]

```
User ───────────────┬── has many ──▶ Service provider profile (one per Service)
  │                 │                      │
  │ admin of        │                      │ member of
  ▼                 │                      ▼
Shared location ◀───┴───────── shared_location_member ── carries ──▶ Working agreement
 = Practice location (no provider owner)                             (current terms + append-only versions)
 + companion row (slug, purpose, time zone, status)
 + opening hours
 + Offering catalog ──opt in──▶ per-provider Offering (linked, price/duration locked)
        │
        └── bookings at it ──▶ Appointment (always ONE provider) ──▶ pays Location account
```

Key invariants:
- An Appointment always belongs to exactly one provider, even for a Team booking (assigned at request).
- A member is a **provider profile**; an admin is a **User**. One person may be both.
- A Shared location works alone and needs nothing above it.
- Personal and Group workspaces are separate spaces; a provider's own calendar should still show their group Appointments (open → 12).

## 4. Roles [Settled unless marked]

| | Location admin (User) | Member (provider profile) | Client |
|---|---|---|---|
| Invite, remove members; approve applications | yes | — | — |
| Set opening hours and the Offering catalog | yes | — | — |
| Manage the Location account and splits | yes | — | — |
| Overwrite a member's Working agreement | yes (consent rules: open → 06) | — | — |
| See appointment details and client name (not clinical notes or inbox threads) | yes, audited | own appointments | — |
| Author own Schedule windows at the location | — | yes, within opening hours | — |
| Opt into catalog Offerings | — | yes | — |
| Accept or decline an assigned Team booking (per own approval mode) | — | yes | — |
| Leave | — | yes | — |
| Set the Assignment mode | yes | — | — |
| Assign an Unassigned booking | yes | — | — |
| Claim an Unassigned booking | — | yes, if eligible (rules: open → 03) | — |
| See other members' appointment details | yes, audited | only what that member shared; otherwise "busy" blocks | — |
| Share own events and articles with the group | — | yes, with attribution | — |
| See the members list and roles | yes | yes | — |
| Make a Team booking, or book a named member | — | — | yes, after disclosure |

Only two roles exist at a location. Finer roles (monitor-only, finance-only) are out of scope.

## 5. Data model [Settled in ticket 01; column detail indicative]

Existing tables that change (2):
- `service_provider_practice_location` — `service_provider_id` becomes **nullable**. Null means shared. Personal locations are unchanged and still cascade-delete with their provider.
- `service_provider_offering` — new nullable link to a catalog Offering; when set, price and duration are **locked** to the catalog.

New tables (names indicative):

| Table | Key columns | Purpose |
|---|---|---|
| `shared_location` (companion, 1:1 with a location) | location id, slug (unique), purpose, time zone, status | What a personal location doesn't have. Status values: open → 06. |
| `shared_location_opening_hours` | location id, weekday, start, end | Outer bound on member windows. |
| `shared_location_member` | location id, provider profile id, status, current Working arrangement | Unique per (location, profile). |
| `shared_location_admin` | location id, user id | Admins are Users. |
| `shared_location_invitation` | location id, invited provider profile, status, expiry | How an admin names a profile: open → 06. |
| `shared_location_agreement_version` | member id, arrangement, text shown, actor, offered/accepted timestamps | **Append-only**; answers "what did they agree to on that date". |
| `shared_location_offering` (catalog) | location id, name, description, duration, price | Template members opt into. |

Consequences of decisions still open (do not build until settled): the **Assignment mode** is an attribute of the location's companion row; the per-member **privacy setting** sits on the membership (granularity: open → 07); shared events and articles are a link to the location (open → 13); an **Unassigned booking** needs a record of its own or a nullable provider on the Appointment, because an Appointment's provider is not nullable today (open → 03).

Untouched: `service_provider_weekly_hours`, Appointments and their location snapshots, location-offering availability, every `organization_*` table and the better-auth plugin.

Rules:
- Same table and same location ids means Schedule windows, offering availability, Appointments and snapshots keep working; a member's windows at a Shared location are their ordinary weekly-hours rows.
- "Exactly one of provider-owned or shared" spans two tables, so it is enforced **in the write path plus a test**, not a single CHECK.
- A Shared location is never deleted by a member leaving.
- Two enforcement lookups must be cheap: memberships by profile (indexed), and personal locations (`service_provider_id` set).
- The better-auth organization plugin is **not** used: its member table is keyed by User, its invitation by email, its role is free text, and a plugin team has no roles and cannot exist without an organization. A Shared location is not a plugin team.

## 6. Behaviour

### 6.1 Membership [Settled: routes; Open → 06: details]
- Join by **invitation** (carries the exact Working agreement offered) or by **application** that a Location admin approves. Applying to a location is different from the platform approving a provider profile (`applicationReviewMode`).
- Open → 06: how an admin names a profile; acceptance and expiry; application states; last-admin rule; what leaving or removal does to future Appointments, windows, catalog opt-ins and attributed money; location status transitions (archive, never delete).

### 6.2 Working agreement and arrangement [Settled; enforcement Open → 06]
Nested levels, set **per member**, sent with the invitation, overwritable by a Location admin, binding the **provider profile only**.

| Arrangement | This location | Own independent practice (personal locations) | Other Shared locations |
|---|---|---|---|
| one-location | yes | no | no |
| individual | yes | yes | no |
| multi-location | yes | yes | yes |

Stored as current terms on the membership plus append-only version rows. Open → 06: acceptance against what the provider already has (existing personal locations, other memberships, future Appointments); enforcement while bound (block or warn); whether the provider must consent to an overwrite, and grandfathering.

### 6.3 Availability and pooling [Settled; contract in ticket 02]
- A member sets their own Schedule windows at the location, bounded by the location's opening hours.
- **Team pool** = members at that location, in the same Service, holding a linked Offering enabled at that location.
- A Team booking shows a slot when **any** pool member is free, using the catalog Offering's single uniform duration.
- A named-provider booking at the location consumes that member's availability, so the pool shrinks consistently.
- Contract (ticket 02): location time zone; opening hours clip windows at read time; busy = real Appointments plus the member's own policy; 15-minute location grid; times only for the client; catalog edits keep booked Appointments and flag clashes.

### 6.4 Offering catalog [Settled]
The location owns catalog Offerings. Opting in creates a normal per-provider Offering linked back to the catalog (price and duration locked) plus the existing location-offering availability row. Booking, payment, snapshot and receipt code that reads the per-provider Offering is **untouched**. Personal Offerings stay per provider.

### 6.5 Team booking and assignment [Settled: modes; Open → 03: state machine]
- The client picks the location first; the pool never spans locations.
- A Location admin sets a per-location **Assignment mode**:
  - **auto**: the pool member with the least load that day;
  - **round-robin**: rotate through the pool ("robin-hood" was the word first used; read as round-robin, **unconfirmed**);
  - **manual**: the booking waits in the **Unassigned** list until an admin assigns it or an eligible member claims it.
- Auto and round-robin assign at request. The member's own approval mode then applies; on decline or timeout the booking moves to the next member, and one with nobody left joins the Unassigned list.
- Once assigned, the Appointment belongs to exactly one provider.
- Open → 03: state machine against the existing Appointment `status`; where an unassigned booking is stored; who sees, claims and assigns from the Unassigned list and whether it expires; the round-robin pointer and its fairness; changing the mode while bookings are in flight; what "load" counts and the tie-break; **race safety** (two clients on the last slot; two requests choosing the same member; two members claiming one booking); notifications and impact alerts.

### 6.6 Money [Settled: intent; Open → 05: mechanism]
- Every booking at a Shared location pays its **Location account**; the platform tracks and pays out configurable **Member splits**. Bookings at a provider's personal locations still pay that provider.
- The product owner chose on-platform splits and payouts, against the recommendation to defer that.
- What the research established (details in `assets/razorpay-location-account-splits.md`):

| Fact | Consequence |
|---|---|
| A linked account can be a business; one payment can carry several transfers, also created after capture | A Location account is possible; attribution after auto-assignment works. |
| No documented way to pay members out of a linked account's balance | "Location account receives it all, then payouts" is **not** a supported Route flow. |
| Refunds are debited from the platform; a full refund can reverse every transfer, and a reversal fails without balance | Refunds after payout need a rule. |
| 0.25% + GST per transfer, on top of the gateway fee | More member transfers cost more. |
| Route needs the platform above INR 40 lakh turnover; each linked account must directly interface with the customer | A gate on the platform, and on the Location account's eligibility. |
| Today's code is single-payee end to end; the transfer id is not stored; no refund/reversal code exists | Schema and flow changes, and two existing gaps. |

- Open → 05: the real mechanism (direct transfers to each recipient, Direct Transfer, or platform-held funds); split configuration; payee legal identity and KYC; payment timing on reassignment; refunds and disputes with splits; departure from Route v1 assumptions.
- Unconfirmed: whether Razorpay accepts a group whose members deliver the service, the turnover threshold today, GST treatment.

### 6.7 Visibility, disclosure, audit [Settled: policy; Open → 07: specifics]
Admins see appointment details and the client's name, **not** clinical notes or inbox threads. The client is told at booking. Every admin view is audited. **Member privacy [Settled: model].** Private by default: other members see only "busy" blocks for a member's Appointments until that member opts in to sharing details. It never applies to Location admins, who keep the disclosed, audited view. Open → 07: granularity (per member, per Appointment, per profile), exactly what other members see when a member hasn't shared, withdrawing a share, the interaction with Unassigned bookings, and the disclosure wording, consent record, audit record shape and retention, and the effect of a member leaving.

### 6.8 Public page [Settled: URL; Open → 08: contents]
`/location/{slug}`, a static prefix, so it never collides with the shared Service-slug-or-username segment. `location` becomes a reserved word. Open → 08: contents, slug rules and immutability, discovery (Service directories, hub search, sitemap) under each Service's status rules, visibility and SEO, member switching in the provider app.

### 6.9 Group workspace [Settled: shape; Open → 12: design]
Reached from the workspace switcher in the provider app: the provider's **Personal workspaces** first, then their **Group workspaces**, then ways to join. A Group workspace works like a Personal one but combined:
- **Members** with each member's role (Location admin or member) and Service.
- **Appointments**, both assigned and unassigned, with each member's privacy applied.
- **Events and articles** that members have shared.
- Admin-only settings: opening hours, Offering catalog, Assignment mode, invitations and applications, Location account.

Open → 12: switcher structure and memory of the last workspace, the route shape (likely authenticated routes beneath `/location/{slug}`, as `/$service` does for a Service), screens and navigation, how a member's own calendar shows group Appointments, and notifications.

### 6.10 Sharing events and articles [Settled: model; Open → 13: mechanics]
A member shares **their own** event or article with the group, with attribution, and can unshare it. Ownership does not change. Group-owned content is not part of this. Open → 13: the data link, who may share and whether an admin can hide an item, visibility on the workspace and public page, edit rights (expected none), leaving and unpublishing, SEO, and audit.

## 7. Worked scenarios

1. **Team booking, happy path.** A client opens `/location/jayanagar-physio`, picks *Physiotherapy → Initial consultation (45 min, ₹800)* from the catalog. Slots appear where at least one of the three opted-in physios is free. The client takes 10:00. Dr. Rao has 1 Appointment that day, Dr. Mehta 3, so it is assigned to Dr. Rao.
2. **Decline and reassign.** Dr. Rao's approval mode is manual and she declines. The request reassigns to the next least-loaded free member. If nobody remains, the client is told (handling: open → 03).
3. **Named booking.** A client books Dr. Rao by name at the same location. Her 10:00 is consumed, so a later Team booking no longer counts her for that slot.
4. **Arrangement conflict.** Dr. Rao's osteopathy profile joined Jayanagar as *individual*. A second location invites the same profile as *one-location*. She cannot accept while a member at Jayanagar. Her *physiotherapy* profile is unaffected, since agreements bind a profile only.
5. **Admins are Users.** A front-desk manager is an admin only. The practising owner is an admin (as a User) and a member (as a profile).

6. **Manual mode.** A location is set to *manual*. A Team booking arrives and lands in the Unassigned list. Two eligible physios see it; Dr. Mehta claims it first and the other's claim is refused. It becomes Dr. Mehta's Appointment and her approval mode applies.
7. **Privacy.** Dr. Rao has not shared details. Dr. Mehta sees 10:00–10:45 as "busy" in the Group workspace, without the client's name or Offering. The Location admin sees the full details, audited. After Dr. Rao opts in to sharing, Dr. Mehta sees the details too.

## 8. Decision log [Settled]

| Decision | Chosen | Rejected (why) |
|---|---|---|
| Name of the unit | **Shared location** | *Clinic* (health-specific; the Service provider definition already says "clinic"), *Organization* (collides with the hidden per-Service organization). |
| Owner | The location's own group | One provider owns and shares (breaks when they leave). |
| Tier above locations | Ruled out | Entity/chain/brand tier (owner's call to keep it simple; not designed, not precluded). |
| Client booking | Team booking **and** named member | Team only, named only (osteopathy is relationship-driven). |
| "Timings optimized" | Pooled availability only | Room capacity, gap minimization (owner declined). |
| Services per location | Mixed allowed; pool per Service + Offering | One Service per location. |
| Pool scope | The location the client picks | Whole-organization or any-location pooling (out of scope). |
| Offerings for pooling | Catalog template creating linked per-provider Offerings | Match by name (durations and prices differ); Appointments referencing catalog directly (touches every booking and payment path). |
| Assignment | A per-location mode set by an admin: auto (least-loaded), round-robin, or manual (Unassigned list, admin assigns or member claims); then the member's approval mode | One fixed rule; gap minimization and earliest-available (out of scope). |
| Whose hours | Members author windows within opening hours | Free hours with no bound; admin-set shifts. |
| Membership | Invitation or application with approval | — |
| Member identity | **Provider profile** | User (a User has one profile per Service). |
| Admin identity | **User**, may be a non-provider | Admins must be members. |
| Agreement scope | Per member, binds the profile only | Location-wide default; binds the whole person (cross-Service enforcement). |
| Agreement storage | Current terms + append-only versions | Current terms with history only in the audit log. |
| Location table | Extend Practice location (null provider owner) + 1:1 companion | Separate location table; nullable columns on the shared table. |
| Plugin | Not used for Shared locations | A location as a plugin team (see §5). |
| Money | Location account with configurable splits (intent) | Provider-paid only; deferring splits (owner chose splits). |
| Visibility | Details + client name, disclosed and audited | None; everything incl. notes and inbox. |
| Public URL | `/location/{slug}` | Top-level `/{slug}` (a third collision class). |
| Member privacy | Private by default; per-member opt-in to share; never applies to admins | Hiding from admins too (contradicts the disclosure the client was given); shared by default (exposes client details until someone changes a setting); fixed privacy with no choice. |
| Sharing events and articles | A member shares their own, with attribution, and can unshare | Group-owned content (a second ownership model); both. |
| Group workspace | A combined workspace listed after the Personal ones in the switcher | Folding group activity into each Personal workspace only. |

## 9. Constraints from existing code

- Practice location: `src/db/schema/service/provider/location.ts` (about 6 files read it: `src/features/osteopathy`, `provider-app/locations`, `provider-app/appointments`). Making `service_provider_id` nullable must be checked at each.
- Schedule windows: `weekly_hours.ts` (per provider and location; `location_id` is `RESTRICT`). Offerings: `offering.ts` (per provider). Appointments: `appointment/index.ts` (one provider; location snapshot on terminal status).
- Payments: `src/features/provider-app/payments/` and the Razorpay Route v1 map: one provider account, full-price transfer, no commission, full refunds only.
- Routing: one top-level dynamic segment is a Service slug or a username (`src/routes/$service.tsx`), which is why the public prefix is static.
- The provider app's workspace switcher is `src/components/provider-app/service-switcher.tsx` (Services, pending applications, joinable Services), mounted in `provider-app-shell.tsx`. Articles link to providers many-to-many with a role (`article_provider`), events to organizers many-to-many with a publicly-listed flag (`event_organizer`), so sharing to a group is a new link, not a new ownership model.
- The plugin's team-creation endpoint is already live and gated only by role. Not part of this design, but relevant if anything is ever built on it.

## 10. Open questions and order of work

| Ticket | Decides | Blocked by |
|---|---|---|
| 02 Pooled availability | Done | — |
| 05 Money model | The real payout mechanism, splits, KYC, refunds | — |
| 06 Member lifecycle | Invites, applications, enforcement, leaving, status | — |
| 08 Public page and discovery | Page contents, slugs, discovery | — |
| 03 Team booking lifecycle | State machine, timeout, races | 02 |
| 07 Visibility, disclosure, audit | Fields, consent, audit shape | 03 |
| 09 Migration and rollout | Promoting existing locations, ordering | 02 |
| 12 Group workspace | Switcher, routing, screens, coexistence with Personal | 06, 07 |
| 13 Shared events and articles | Sharing data, permissions, lifecycle | 08 |

Suggested slices (ticket 09 settles the order; each is independently useful):
1. **Group basics:** schema, creating a location, membership, agreements and enforcement, member windows, named-provider booking, public page. Needs 06 and 08.
2. **Pooling:** catalog and pooled availability read. Needs 02.
3. **Team booking:** assignment and reassignment. Needs 03.
4. **Money:** Location account and splits, the highest external risk. Needs 05.
5. **Group workspace and sharing:** the switcher, screens, privacy and shared events and articles. Needs 12 and 13, and builds on slices 1 and 3.

## 11. Risks

- **Money:** the settled routing has no supported Razorpay mechanism; the turnover gate and per-account review are unconfirmed. This can reshape the design.
- **Concurrency:** assignment must be race-safe alongside the existing overlap prevention.
- **Privacy:** admin visibility of client names is health data; disclosure and audit are mandatory. Member privacy is private by default so nobody exposes client details by forgetting a setting.
- **Unassigned bookings:** they have no provider, but an Appointment always has one, so their storage is a real schema decision (ticket 03).
- **Existing assumptions:** code that assumes a location always has a provider owner.
- **Migration:** promoting a personal location in place changes its payee for new Appointments only.

## 12. Sources

- Map: `map.md`. Tickets: `tickets/01`–`09`, `12`, `13` (10 and 11 ruled out). Research: `assets/razorpay-location-account-splits.md`.
- Related maps: Multi-Location Appointment Offerings, Appointment Booking Policies, Payment Settings, Razorpay Route v1 Implementation, Platform Admin Console, Multi-Service Platform Implementation.
