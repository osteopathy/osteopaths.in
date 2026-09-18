---
type: grilling
blocked_by: [02]
undermined_by: []
assets: []
---

# Define the Service Community Room

## Question

What is the full contract for the Service community — one shared, two-way group conversation per Service, auto-joined by every Service provider the instant their application for that Service is approved (per ticket 02's onboarding/approval sequence)?

Ground this in the `user-to-user-inbox` map's decisions, reusing what still fits and reopening only what it explicitly scoped to 1:1 and single-Service:

- That map's `connectionTable` / `conversationTable` / `conversationMessageTable` / `conversationUnreadTable` schema is built for exactly two participants (`connection_distinct_users_check`, a unique pair index, one `conversation` per `connection`). Decide whether the Service community room reuses this schema by introducing a genuine N-participant membership model (a new membership table, conversations without a 1:1 `connectionTable` premise), or is a materially different construct that happens to reuse the same PartyKit realtime transport and message/unread mechanics.
- The inbox map deferred attachments, reactions, read receipts, editing, deletion, and typing indicators for 1:1 — decide whether the Service community room inherits those same deferrals (recommended, for consistency) or needs its own call.
- Moderation: per this map's settled scope, a platform admin can remove a message or mute/remove a provider from the room (minimal moderation only) — decide where that control surfaces (the admin console's Service or Service-provider area) and what it needs to record for audit, consistent with `platform-admin-console`'s audit-every-mutation constraint.

Decide: the concrete schema/membership model for the room; whether a provider who holds profiles in two Services sees two separate rooms or one combined feed; what "leaving" means (can a provider leave voluntarily, or only be removed by an admin); and the exact moderation action surface and audit record.

## Done when

The Service community room's membership model, message/realtime mechanics, and moderation contract are explicit enough to build without further judgment calls, and its relationship to the existing 1:1 Connection/Conversation schema (shared transport vs. separate construct) is unambiguous.

## Answer

**Schema: a separate construct, not a stretch of the 1:1 tables.** `connectionTable`/`conversationTable` are structurally 2-party (`connection_distinct_users_check`, a unique pair index, one `conversation` per `connection`) and stay exactly as `user-to-user-inbox` defined them — untouched. The Service community room is new: one room per Service (created alongside the Service, existing implicitly for every `active` Service rather than needing its own admin-created row), a `service_community_membership` table (`serviceId`, `userId`, `status: "active" | "left" | "muted" | "removed"`, timestamps) representing who's in it, and a `service_community_message` table (`serviceId`, `senderId`, `body`, timestamps) shaped like `conversationMessageTable` but keyed by `serviceId` instead of `conversationId`. It reuses the same PartyKit realtime transport and unread-count mechanics as the 1:1 inbox (one PartyKit room per Service, mirroring one room per Connection), just with N participants instead of 2.

**Membership.** Auto-derived from an approved Service provider profile (ticket 02), minus anyone with a `left` or `removed` membership row. A provider can voluntarily leave at any time and rejoin freely afterward (leaving just flips their row to `left`; rejoining flips it back to `active` — approval status is untouched either way, leaving the room has no bearing on their provider profile or bookings). Two Services means two entirely separate rooms with separate membership — a provider holding profiles in both osteopathy and photography is a member of both rooms independently, never one combined feed, consistent with this map's "one distinct profile per Service" call.

**Deferred features.** Inherits `user-to-user-inbox`'s exact deferral list for consistency: no attachments, reactions, read receipts, editing, deletion, or typing indicators in v1.

**Moderation.** Surfaces from the existing Service-provider detail view in the admin console — no new moderation-specific dashboard. A platform admin can remove a specific message or mute/remove a provider from their Service's room directly from that provider's own admin record. Every such action is audited per `platform-admin-console`'s audit-every-mutation contract: actor, target provider, Service, action (message-removed / muted / removed), reason, and timestamp. `muted` keeps the provider a visible member who can read the room but not post; `removed` is a full admin-initiated removal, functionally the same end state as leaving but distinguished from a voluntary `left` by the audit trail recording an admin as the actor. An admin can reinstate a `muted` or `removed` provider back to `active` at any time, using the same transition a voluntary rejoin uses.
