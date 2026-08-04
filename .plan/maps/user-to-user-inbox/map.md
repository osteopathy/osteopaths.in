# User-to-User Inbox

## Destination

A handoff-ready product and technical specification for an inbox where an authenticated User can see fellow service providers in the default osteopathy service, fetch their service-provider profile context, and message them in canonical one-to-one Conversations powered by PartyKit.

## Notes

- Domain: service-provider messaging.
- Consult `CONTEXT.md` for the canonical terms `User`, `service provider`, `Connection`, and `Conversation`.
- The first version uses the default osteopathy service through an explicit service identifier.
- Selecting a fellow service provider creates or reuses a Connection immediately.
- A Conversation is one-to-one and uses one deterministic PartyKit room per Connection.
- Conversation history is durable in the application database; PartyKit provides realtime delivery and synchronization.
- Messages are plain text with history, realtime delivery, and unread state. Attachments, reactions, read receipts, editing, deletion, and typing indicators are deferred.
- This map records decisions only. Implementation, automated tests, and deployment are downstream unless a ticket explicitly says otherwise.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

## Not yet specified

- How service-provider profile context is shaped and fetched without leaking private fields.
- The durable schema and lifecycle for Connections, Conversations, messages, and unread state.
- The PartyKit authentication, room protocol, reconnect, and database synchronization contract.
- The inbox route's list/detail layout, loading and failure states, and navigation behavior.
- The handoff acceptance contract across server functions, database, PartyKit, and UI.

## Out of scope

- Chat requests, approval workflows, blocking, reporting, moderation, or privacy controls.
- Group conversations or any room with more than two participants.
- Attachments, reactions, read receipts, editing, deletion, and typing indicators.
- Presence-driven eligibility; offline fellow service providers remain listable.
- Multi-service selection beyond the default osteopathy service.
