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

Wired end-to-end — this turned out to need more than the settings form alone, since the whole path from form to DB was discarding the value at three separate layers:

- `src/features/provider-app/profile-settings/form.ts`: removed `disabled: true` from `otpVerificationEnabled`, updated its description, and `createAppointmentBookingFields` now reads `profile.bookingVerificationMode === "otp_required"` instead of hardcoding `false`.
- `src/features/osteopathy/types.ts`: `UpdateProviderBookingInput` now `Pick`s `bookingVerificationMode` too (previously only `otpVerificationEnabled: boolean` existed on this type, with no enum field to carry the value through).
- `src/features/osteopathy/provider-profile.functions.ts`: both `normalizeUpdateInput` and `normalizeBookingInput` were hardcoding `bookingVerificationMode: "no_otp"` (or omitting it) and `otpVerificationEnabled: false` regardless of input — both now derive `bookingVerificationMode` from `data.otpVerificationEnabled` and pass the real boolean through.
- `src/features/osteopathy/provider-profile.server.ts`: `updateProviderBooking`'s `.set({...})` was hardcoding `bookingVerificationMode: "no_otp"` directly in the DB write, ignoring `input` entirely — now uses `input.bookingVerificationMode ?? "no_otp"`, mirroring the pattern the combined-profile-update path (`updateMyOsteopathProfile`, line 254) already used correctly.

Confirmed via `npx tsc --noEmit`: 59 errors before and after (identical baseline, same pre-existing errors — nothing new introduced; verified by stashing the changes and re-running).

No test exists yet for this path — worth a follow-up test on `normalizeBookingInput`'s boolean→enum mapping when this map's implementation pass runs, but out of scope for this planning-ticket resolution.
