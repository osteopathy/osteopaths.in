---
type: task
blocked_by: [05, 08]
undermined_by: []
assets: []
---

# Booking dialog: OTP gate when the provider requires it

## Question

`src/features/osteopathy/public-booking-dialog.tsx` needs the provider's `bookingVerificationMode` threaded into `PublicBookingDialogProps`. When `otp_required`, the dialog's existing `phone` field becomes the MSG91-widget-driven identifier directly (per the map's settled UX decision — one phone field, one verified state, no mismatch possible): render "Send OTP"/"Verify" controls next to it, and disable submission until verified. Verification happens before payment when `isPaymentCollectionEnabled` is on.

Extend `public-booking.functions.ts`'s `createPublicBookingFn` validator/payload with the widget's access-token. In `public-booking.server.ts`'s `createPublicBooking`, after loading the provider: if `bookingVerificationMode === "otp_required"`, require the token and re-validate it server-side via ticket 05's `verifyAccessToken` helper (confirming it matches the submitted `phone`) before creating the booking; throw a `BookingError("validation", ...)` if missing/invalid/mismatched. No persistence of verified state across bookings — every submission re-verifies.

## Done when

A customer booking with an `otp_required` provider cannot submit (or pay, if payment is enabled) without completing OTP verification on the exact phone number submitted; a customer booking with a `no_otp` provider sees no change from today's flow. The server independently re-validates via MSG91, not just trusting a client-reported flag.

## Answer
