# Multi-Service Platform Implementation

## Destination

Ship the multi-Service platform end to end, in production-ready increments: admin-managed Service lifecycle, multi-Service provider onboarding, Service-parameterized provider-app routing, the per-Service community room, and the multi-Service public directory — each landing as a tested, reviewable implementation slice that a second Service (e.g. "photography") can actually be stood up and used through.

## Notes

- Domain: platform Services, provider onboarding, the admin console, provider-to-provider community messaging, and the public directory. Consult `CONTEXT.md` for the canonical terms `Service`, `Service provider`, `Service community`, `Connection`, `Conversation`, and `Announcement`.
- Source decisions: [Multi-Service Platform Expansion](../multi-service-platform/map.md) — all 5 tickets resolved; this map builds exactly what that one specified, without reopening any of it.
- Inherited constraints from `platform-admin-console`: archive/disable rather than delete, audit every mutation, Service creation/configuration is platform-admin scope, versioned/idempotent writes with structured conflicts on stale state.
- Inherited constraints from `user-to-user-inbox`: the 1:1 `connectionTable`/`conversationTable` schema and its PartyKit transport stay untouched; the Service community room is a separate, N-participant construct that reuses the transport pattern, not the tables.
- Ticket 03's routing migration is a **hard cutover**: every `/osteopathy/*` link 404s the moment it ships, with no redirect layer. Sequence its ticket's rollout deliberately and coordinate with anyone relying on the current URLs before merging it.
- This map carries implementation to the destination. Each ticket must leave a tested, reviewable implementation slice.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Implement the Service admin workflow](tickets/01-service-admin-workflow.md) — Built as a new admin `services` area mirroring the Users area; `status` lifecycle column, scoped `service_audit_log` table, per-Service dedicated org/team provisioning, structural slug immutability, zero-usage hard-delete guard. One TOCTOU race in hard-delete found by review and fixed. 178 tests pass; nothing committed. A migration file needs human sign-off before ever touching the live DB (see ticket for why).
- [Implement dynamic Service routing and the hard-cutover migration](tickets/03-dynamic-service-routing-migration.md) — All `osteopathy/**` routes moved to `$service/**`, `provider-access.ts` and `requireOsteopathyProvider()` (14+ call sites) Service-parameterized, username-vs-slug collision checks added. Discovered and fixed a deviation from the ticket text: `/$service` and `/$username` turned out to structurally collide (TanStack Router picks dynamic siblings by declaration order, not content), silently breaking every public profile page — resolved by consolidating them into one route that branches on the live Service-slug set. 179/179 tests pass; nothing committed, left on `claude/multi-service-ticket-03-routing` for review.

## Not yet specified

<!-- The route to the destination is fully specified by the linked planning map; nothing here is unticketed fog. -->

## Out of scope

- A unified provider profile spanning multiple Services, brand/marketing positioning changes, and client-to-provider in-app messaging — all ruled out at the planning stage; see the [Multi-Service Platform Expansion](../multi-service-platform/map.md) map's own Out of scope section.
- Trust-based cross-Service auto-approval, provider-creatable sub-communities, and in-room reporting/automated moderation beyond admin remove/mute — left as unresolved fog on the planning map; not part of this implementation pass.
