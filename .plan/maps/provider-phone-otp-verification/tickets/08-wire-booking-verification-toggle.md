---
type: task
blocked_by: []
undermined_by: []
assets: []
---

# Provider settings: wire the OTP-verification toggle to `bookingVerificationMode`

## Question

`src/features/provider-app/profile-settings/form.ts:305-311` has a disabled placeholder switch, `otpVerificationEnabled`, with description "OTP verification is coming soon." Rename/rewire it to bind to the real, already-plumbed `serviceProviderTable.bookingVerificationMode` enum (`otp_required`/`no_otp`) instead of being a dead disabled field — remove `disabled: true`, update the description, and wire the mapping in `createAppointmentBookingFields` (mirroring the existing `bookingDeliveryMode` mapping at line 356). Confirm `provider-profile.server.ts`'s update path already accepts `bookingVerificationMode` from input (it does, per prior exploration) — no server change expected here, only the settings form.

## Done when

A provider can toggle "require OTP verification for bookings" from their settings page, it persists to `bookingVerificationMode`, and reloading the page reflects the current value. No dependency on tickets 05/09 — this ticket only wires the toggle, not the booking-dialog enforcement of it.

## Answer
