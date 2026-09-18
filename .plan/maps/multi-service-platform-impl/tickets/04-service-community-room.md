---
type: task
blocked_by: [02, 03]
undermined_by: []
assets: []
---

# Implement the Service community room

## Question

Build the per-Service community room per [Define the Service Community Room](../../multi-service-platform/tickets/04-service-community-room.md)'s answer, as a separate construct from the 1:1 inbox schema (leave `connectionTable`/`conversationTable` untouched):

- New `service_community_membership` table: `serviceId`, `userId`, `status: "active" | "left" | "muted" | "removed"`, timestamps.
- New `service_community_message` table: `serviceId`, `senderId`, `body`, timestamps — shaped like `conversationMessageTable` but keyed by `serviceId`.
- One PartyKit room per Service (mirroring one room per Connection in the 1:1 inbox), reusing the existing realtime transport and unread-count mechanics, generalized to N participants.
- Membership auto-derives from an approved Service provider profile (ticket 02) minus anyone `left`/`removed`; a provider in two Services is a member of both rooms independently, never a combined feed.
- Voluntary leave/rejoin: leaving flips the row to `left`; rejoining flips it back to `active`. Neither affects the provider's profile or bookings.
- No attachments, reactions, read receipts, editing, deletion, or typing indicators in v1 (same deferral list as the 1:1 inbox).
- Moderation surfaces from the existing Service-provider detail view in the admin console (no new dashboard): remove a message, or mute/remove a provider from their Service's room. Every action is audited (actor, target provider, Service, action, reason, timestamp) per `platform-admin-console`'s contract. An admin can reinstate a `muted`/`removed` provider back to `active`.

## Done when

Every provider approved into a Service automatically lands in that Service's community room and can send/receive messages in real time; leaving and rejoining work independently per Service; a platform admin can remove a message or mute/remove a provider from the admin console with a full audit trail, and can reinstate them. Covered by tests for membership derivation, independent per-Service rooms, and the moderation action surface.

## Grounding notes (from codebase exploration, before implementation)

- **`blocked_by` corrected to `[02, 03]`.** Every inbox-style server function gates through `requireOsteopathyProvider()` (`src/features/provider-app/provider-access.server.ts`) — the same chokepoint ticket 03 is generalizing. Ticket 04 must build on ticket 03's generalized version, not the current hardcoded one.
- **"Surfaces from the existing Service-provider detail view" doesn't match reality.** There is no per-provider admin detail page in this codebase. Moderation actions belong on the Service detail page ticket 01 already built (`src/features/admin/services/detail.tsx` / `server.ts`) — add new `server.ts` exports (e.g. `removeCommunityMessage`, `muteCommunityMember`, `removeCommunityMember`) following the exact same audit-logged-transaction pattern as `transitionServiceStatus`/`deleteService`, surfaced as a new section/tab in `detail.tsx`.
- **PartyKit is currently one shared party** (`"conversation"` → `party/conversation.ts`, configured in root `partykit.json`), keyed by `connectionId`, with internal callback routes at `src/routes/api/inbox/{authorize,messages,history}.ts` guarded by an `x-partykit-secret` header. Its `ConversationRoom` class keeps the last 50 messages in Durable Object storage and does authorize-callback + broadcast-except-sender. Reusing this exact party for an N-member room would require real changes to its 2-party `{userId, conversationId}` connect model. **Recommendation: add a second party** (e.g. `"service-community"` → `party/service-community.ts`, keyed by `serviceId`) mirroring `ConversationRoom`'s structure (history-in-DO-storage, authorize callback, broadcast-except-sender) with its own `/api/service-community/{authorize,messages,history}` routes — consistent with the planning ticket's own "separate construct, not a stretch of the 1:1 tables" call.
- **No existing tests** for `src/features/inbox/**` or any PartyKit party class — nothing to mirror for realtime-specific testing. Plan to unit-test the new `server.ts` DB functions the way `admin/services/lifecycle.test.ts` does, and treat the PartyKit party class itself as manually-verified/untested, consistent with `conversation.ts` today.
- Schema reference: `connectionTable`/`conversationTable`/`conversationMessageTable`/`conversationUnreadTable` are all in `src/db/schema/inbox.ts`. No file overlap with ticket 01's `service_audit_log`.
