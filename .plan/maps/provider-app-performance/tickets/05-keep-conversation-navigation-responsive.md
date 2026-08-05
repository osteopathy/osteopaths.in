---
type: grilling
blocked_by: [01, 02, 03, 04]
claimed_by:
---
# Keep Conversation Navigation Responsive During Transport Activity

## Question

How should Conversation history, the composer, polling, PartyKit reconnect behavior, and unread updates interact so navigating into or within a Conversation never shows avoidable full-screen loading or loses usable state?

## Done when

The contract covers history hydration, polling and invalidation cadence, transport lifecycle, reconnect and authorization failures, message-send state, and navigation behavior while data is stale or updating.

## Answer

Use separate list and Conversation hydration with responsive transport semantics:

- The inbox list query contains fellows and Conversation summaries only. It must not fetch full message history for every Conversation before rendering.
- The Conversation route fetches history for its selected `conversationId` only. Use separate canonical keys: `["provider-app", "inbox"]` for summaries and `["provider-app", "inbox", "conversation", conversationId]` for messages. Seed a selected thread from cached data when available, but never wait on unrelated histories.
- Keep rendered history visible while the socket is `connecting` or `reconnecting`. A transport transition is an inline status, not a page-level loading state.
- Authorize before joining a PartyKit room. A successful connection delivers a server-sourced history payload, including an explicit empty history. Reconnects re-request history and merge/dedupe by message id and `clientMessageId`.
- Preserve cached history on transport errors and unauthorized close. Unauthorized state shows an explicit recovery action; non-authorization failures show reconnecting/disconnected status and keep history visible.
- HTTP polling is a fallback for PartyKit-disabled or unavailable paths and applies only to the selected Conversation. It must not run concurrently with healthy socket-driven cache updates.
- Normalize the canonical URLs to `/osteopathy/inbox` and `/osteopathy/inbox/:conversationId`, redirecting any trailing-slash variant. Preserve direct entry, use browser history for back navigation where appropriate, and expose the active Conversation selection in the list layout.
- Keep the composer draft until send succeeds. Disable only send while pending or reconnecting, preserve the draft on timeout/server/transport failure, and surface retryable errors inline. Resolve acknowledgements by `clientMessageId` and dedupe merged messages.
- Clear unread state optimistically when opening a Conversation, on socket open, and after inbound history/message delivery; keep the cache update scoped to the active Conversation.
