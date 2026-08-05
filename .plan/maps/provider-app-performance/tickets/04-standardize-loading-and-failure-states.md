---
type: grilling
blocked_by: [01, 02]
claimed_by:
---
# Standardize Provider-App Loading and Failure States

## Question

How should every provider-app screen distinguish initial loading, background refreshing, reconnecting, authorization failure, empty state, and terminal error without replacing usable content with an indefinite spinner?

## Done when

The handoff defines the shared state taxonomy, screen-level rendering rules, recovery actions, accessibility expectations, and which query/router signals map to each state.

## Answer

Adopt one layered state contract across provider-app screens:

- **Initial load:** when no usable data exists, show one page or section loading state. Use a status/live-region treatment and do not also render an empty state.
- **Background refresh:** when cached content exists and `isFetching` is true, keep the content rendered and show a subtle polite “Updating…” indicator. Do not replace the page with a spinner.
- **Mutation pending:** disable only the affected action, preserve the rest of the screen, and keep entered form or message content available.
- **Reconnecting:** keep cached Conversation history and the composer usable; show an inline non-blocking reconnect notice. Transport status must not become a page-level loading state.
- **Authorization failure:** make the state explicit with the correct sign-in/forbidden action. Do not return a blank `null` shell or redirect before session resolution.
- **Empty:** render only after loading completes successfully and the result is empty. Use a descriptive empty state with a clear next action; empty is not an error.
- **Terminal error:** use an inline or page-level `role="alert"` with a retry action. Reserve a full-page error for missing or invalid route data.

Auth/session handling is centralized at the provider-app entry and route shell: while the session is pending, show one dedicated initial state; after it resolves, keep authenticated users in the app and redirect signed-out users through the appropriate public entry. Feature pages must not repeat the session loading gate.

Accessibility requirements:

- Initial loading may announce status; background refresh and reconnect notices use polite live-region messaging.
- Terminal and authorization failures use assertive alert semantics and keyboard-accessible recovery actions.
- Preserve focus during background refresh/reconnect; move focus to the first blocking error or recovery action only when the current route cannot proceed.
- Keep retry, back, and submit controls keyboard accessible and visibly indicate action-scoped pending state.

Specific corrections called out by the current implementation are guarding the offerings empty state with successful completion, adding retry/error handling to client detail loading, removing hard Conversation loading replacement after cached data exists, and eliminating duplicated profile-settings session gates.
