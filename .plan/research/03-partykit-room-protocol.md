# Research: PartyKit Room Protocol for User-to-User Inbox

**Ticket:** `03-partykit-room-protocol`  
**Map:** `.plan/maps/user-to-user-inbox`  
**Date:** 2026-08-04  
**Status:** Research complete — ticket NOT closed

## Findings

PartyKit is not installed in this project. The expected additions are `partykit`
and `partysocket`. The repository uses Better Auth with opaque session tokens,
Drizzle over Turso/libsql, and Cloudflare Workers for the main app.

Use one PartyKit room per `Connection`:

```text
party = conversation
room = connection.id
```

The Connection ID is stable and deterministic, so both participants always join
the same room and no separate room registry is needed.

Better Auth tokens cannot be verified inside the PartyKit Durable Object without
an application database call. The PartyKit `onBeforeConnect` handler should
call a secured internal `POST /api/inbox/authorize` route on the main app. That
route validates the opaque session token, checks that the User belongs to the
Connection, and returns the authenticated `userId`. The PartyKit handler can
propagate that identity to `onConnect`.

The room should use hibernation. In-memory state must be rebuilt from
`room.storage` in `onStart`; class fields and manually attached listeners do not
survive hibernation. `onConnect` should attach the authenticated User identity
to the socket and replay a bounded recent history window. `onMessage` should
validate plain-text payloads, persist a hot-cache copy in `room.storage`,
broadcast only to the other participant, and acknowledge the sender.

The Durable Object should not import the application's Drizzle/libsql database.
Durable writes should go through a secured internal
`POST /api/inbox/messages` route. A secured history endpoint is also needed to
seed a room after a cold start when PartyKit storage has no cached messages.

PartySocket provides reconnecting WebSockets. On reconnect, the room should
replay recent history and the client should deduplicate by server message ID
and client-generated message ID. Session expiry while a socket is open is not
detected until reconnect; the client must surface that boundary and redirect to
sign-in rather than retry forever.

## Open points for downstream tickets

- Ticket 02 must define the durable message schema before cold-start history
  synchronization can be finalized.
- Ticket 04 must define unread-state persistence and signaling.
- The message character limit remains a product decision.
- PartyKit deployment needs a separate deploy step from the main Worker.

## Sources

- https://docs.partykit.io/reference/partyserver-api/
- https://docs.partykit.io/guides/authentication/
- https://docs.partykit.io/guides/persisting-state-into-storage/
- https://docs.partykit.io/guides/scaling-partykit-servers-with-hibernation/
- https://docs.partykit.io/reference/partysocket-api/
- https://docs.partykit.io/guides/using-multiple-parties-per-project/
- `src/lib/auth.ts`
- `src/lib/auth-client.ts`
- `src/db/index.ts`
- `src/db/schema/user/index.ts`
- `src/db/schema/user/session.ts`
- `src/features/provider-app/provider-access.server.ts`
- `wrangler.jsonc`
