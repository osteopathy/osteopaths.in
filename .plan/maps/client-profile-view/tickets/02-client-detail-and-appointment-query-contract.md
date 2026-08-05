---
type: grilling
blocked_by: [01]
claimed_by: copilot-cli
---
# Client detail and appointment query contract
## Question

What provider-authorized data contract powers the Client profile when Client details and appointments are separate queries, including the core profile fields, the Upcoming/Past/Cancelled/All views, status/date mapping, limits or pagination, and independent loading/error/empty states?

## Done when

The Client query, each appointment query/filter, lifecycle-to-view mapping, bounded-history policy, and UI state contract are specified without exposing implementation-only fields.

## Answer

- **Two independent queries:** The profile route starts a provider-authorized `getClientProfile(clientId)` query and a separate provider-authorized `listClientAppointments({ clientId, view, limit, cursor })` query. Both call `requireOsteopathyProvider`, constrain by the authenticated `serviceProviderId`, and treat a missing client outside that provider as `Client not found`; no `linkedUserId` or cross-provider identity lookup is exposed.
- **Client payload:** Return only profile-facing fields: `id`, `name`, `email`, `phone`, `status`, and provider-private `internalNotes`. Do not return `metadata`, `linkedUserId`, provider/user foreign keys, or persistence timestamps. The detail query may return archived or blocked profiles when the provider owns them so the profile remains addressable.
- **Appointment payload:** Return a bounded summary containing `id`, `startAt`, `endAt`, lifecycle `status`, the nullable offering display `{ id, name }`, and appointment `notes` when present. Do not expose raw ownership, booking-verification, notification/payment, transfer, or other implementation-only columns. Only appointments whose `clientId` equals the requested provider-owned Client are included; unlinked appointments are not inferred from snapshot name, phone, or email.
- **Views and default:** `view` is one of `upcoming | past | cancelled | all`, defaulting to `upcoming`. The server captures one `now` instant per request. `Upcoming` means `startAt > now` and status `requested`, `pending`, `accepted`, or `confirmed`. `Past` means `endAt <= now` and status is not `cancelled`, `rejected`, or `withdrawn`; terminal `completed` and `no-show` records are Past (so no-show is never omitted). `Cancelled` means status `cancelled`, `rejected`, or `withdrawn`, regardless of date. `All` includes every linked appointment, including future, past, and cancelled records. A record is not duplicated between Past and Cancelled.
- **Ordering and pagination:** Never fetch unbounded history. Each request accepts an opaque cursor and `limit`, defaults to 25 items, and clamps the maximum to 50. The response is `{ items, nextCursor }` (null when exhausted); there is no required total count. Upcoming sorts oldest-first by `(startAt, id)`; Past, Cancelled, and All sort newest-first by `(startAt, id)`, with the cursor encoding that view/order and the last tuple. The UI presents “Load more” when `nextCursor` exists; changing view resets the cursor.
- **Query keys/options:** Keep profile and appointment cache entries separate, e.g. `providerAppQueryKeys.client(clientId)` and `providerAppQueryKeys.clientAppointments({ clientId, view, limit, cursor })`. The appointment key includes every filter so switching views cannot reuse another view’s page. Profile and appointment options may refetch independently and invalidate independently after later edits or appointment mutations.
- **Independent UI states:** Render profile details and appointments as separate sections. Each section has its own initial loading skeleton, background-refresh indicator, retryable error state, and empty state; an appointment error does not replace loaded Client details, and a Client error does not suppress an independently successful appointment result. Empty copy names the selected view (“No upcoming appointments”, etc.), and loading/error/empty states never masquerade as a successful empty list.
