---
type: grilling
blocked_by: [02, 03]
---
# Define the Analytics Query and Authorization Contract

## Question

What server function/API and query shape should return the provider's approved analytics metrics, including authorization, date filters, status/source rules, null or unavailable metrics, and cache/refetch behavior?

## Done when

The server-side contract is precise enough to implement and test against the existing provider-app query patterns without cross-provider data exposure.

## Preparation notes

- Follow the existing provider-app server-function pattern with a validated date range and `requireOsteopathyProvider`.
- Every metric query must constrain by the authenticated service provider ID.
- Add analytics query keys/options alongside the existing provider-app query options; date range belongs in the query key.
- Existing conventions support explicit `YYYY-MM-DD` validation, half-open UTC boundaries, and provider timezone conversion.
- The response should distinguish genuine zero, unavailable page-view history, and terminal query errors if the product contract requires those states.

## Fleet preparation notes

- Proposed server read: `GET` analytics server function accepting only `{ from, to }`; provider identity comes exclusively from `requireOsteopathyProvider`.
- Proposed response:
  `{ range: { from, to, timezone }, metrics: { appointmentBookings: { value }, newClients: { value }, completedAppointments: { value } } }`.
- Bookings exclude `rejected`, `withdrawn`, and `cancelled`, include online and offline sources, and use `createdAt`.
- New Clients use provider-owned profiles created in-range with current `active` status.
- Completed Appointments use `status = "completed"` and scheduled `startAt` in-range.
- Date inputs are strict provider-local `YYYY-MM-DD` values converted to UTC half-open boundaries; malformed, reversed, and DST-invalid ranges require explicit errors.
- Query keys include both dates; cached data may be reused only for the same authenticated provider. Page views are omitted entirely.
- Acceptance coverage should include provider isolation, auth failures, status/source rules, exact boundary instants, DST transitions, and zero-count responses.

## Answer

Implement a provider-scoped `GET` analytics server function accepting only strict provider-local `YYYY-MM-DD` `from` and `to` dates. Resolve the provider from the existing authenticated provider-access helper; never accept a provider ID from the client.

Return:

```ts
{
	range: { from: string; to: string; timezone: string };
	metrics: {
		appointmentBookings: { value: number; status: "ok" } | { value: null; status: "error"; errorCode: string };
		newClients: { value: number; status: "ok" } | { value: null; status: "error"; errorCode: string };
		completedAppointments: { value: number; status: "ok" } | { value: null; status: "error"; errorCode: string };
	};
	bookingTrend: Array<{ label: string; value: number }>;
}
```

Successful metrics always return explicit counts, including zero. Appointment bookings exclude rejected, withdrawn, and cancelled records and include online and offline sources. New Clients are active provider-owned profiles created in-range. Completed Appointments use `status = "completed"` and scheduled `startAt` in-range.

Convert provider-local date boundaries to a UTC half-open range and reject malformed, reversed, or unconvertible ranges before querying. Reuse existing provider-access authorization errors. If one metric query fails, return the other metrics and mark the failed metric with `status: "error"` and a stable error code. Use manual refresh only; do not invalidate analytics queries after Appointment or Client mutations.
