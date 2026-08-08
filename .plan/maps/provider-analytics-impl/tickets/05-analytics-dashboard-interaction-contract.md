---
type: prototype
blocked_by: [01, 02, 04]
---
# Shape the Analytics Dashboard Interaction Contract

## Question

What should the analytics area render for the approved metrics across desktop and mobile, including summary cards or charts, loading and refreshing states, empty and unavailable data, errors and retry, accessible labels, and the selected time range?

## Done when

A concrete low-fidelity dashboard artifact and its interaction states are accepted as the implementation target.

## Preparation notes

- Existing `Card`, `ChartContainer`, tooltip, legend, skeleton, empty-state, and retryable-error components can support the dashboard.
- The current shell constrains content to `max-w-md`; desktop widening would be a separate accepted design decision.
- Mobile should stack metric cards and keep chart labels/tooltips within the viewport.
- Required states include initial loading, non-blocking refresh with prior data, retryable error, empty data, unavailable page-view data, unauthorized/session expiry, and date-range changes.
- A prototype remains necessary to settle the visual hierarchy, chart/card choice, controls, and accessibility labels.

## Answer

Use the revised Variant C structure from the throwaway prototype route `/osteopathy/analytics-prototype?variant=C`:

- Header: **Analytics report**, without a duplicate top-right Refresh action.
- Controls: the existing `date-range` form field with a single adjacent **Refresh** button.
- Main report: a compact, horizontally safe metric-detail table for Appointment bookings, new Clients, and Completed Appointments.
- Immediately below the report: a weekly bookings section using the shared shadcn chart primitives with a proper Recharts `BarChart`, tooltip, accessible axis labels, and responsive sizing.
- Required states: initial loading, manual refreshing while retaining prior data, retryable error, zero-data empty state, and per-metric error status.
- Keep the current provider shell width and mobile-first stacking; do not widen the shell as part of this ticket.
