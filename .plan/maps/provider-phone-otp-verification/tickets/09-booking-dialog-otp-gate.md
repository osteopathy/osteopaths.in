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

Wired end-to-end:

- `src/features/osteopathy/types.ts` / `directory.server.ts`: `OsteopathProfileResponse["provider"]` and its single backing query (`getOsteopathProfileByUsername`) now carry `bookingVerificationMode` — it wasn't exposed on the public-facing profile type at all before this (only on the authenticated `MyOsteopathProfileResponse`).
- `src/features/osteopathy/public-booking-dialog.tsx`: new required `verificationMode` prop, threaded from `public-profile-page.tsx`. When `otp_required`, the existing `phone` field's live value is tracked via the `Form`'s `onValuesChange` (mirroring how `locationId`/`serviceId` are already tracked) and drives a `useMsg91Widget()` instance directly — a "Send OTP" / OTP-input+"Verify"/"Resend" block renders inline, gates the submit button (`disabled` includes `otpRequired && !isPhoneVerified`), and resets on dialog close. Verification is tied to the exact phone value at the moment of success (`otpVerifiedPhone`), so editing the phone after verifying un-verifies it — no way to verify one number and submit a different one client-side.
- `public-booking.form.ts` / `public-booking.server.ts`'s `PublicBookingInput`: added an optional `phoneVerificationToken` field/type, threaded automatically through `createPublicBookingFn` (its validator is `publicBookingSchema` directly).
- `createPublicBooking`: the actual gate. A lightweight pre-check (columns-only query) reads `bookingVerificationMode` *before* opening the write transaction — deliberately, since `verifyMsg91AccessToken` is an external network call and the codebase's existing `BEGIN IMMEDIATE` transaction comment warns against holding that write lock any longer than necessary. When `otp_required`: missing token throws `BookingError("validation", ...)`; otherwise the token is round-tripped through ticket 05's `verifyMsg91AccessToken`, and the confirmed phone is compared against the submitted phone via the existing `normalizeBookingPhone` (already used for client-blocking checks) — a mismatch throws. Inside the transaction, a defense-in-depth re-check handles the narrow race where a provider flips `no_otp → otp_required` between the pre-check and the transaction's own provider read (asks the client to re-verify and resubmit, since we can't call out to MSG91 from inside the transaction).

**Tested**: full suite 183/183 passing (the earlier ticket-05 run's 1 flaky timeout didn't recur at a longer timeout, and disappears entirely at default timeout when run alone — confirmed unrelated to any of this work). `npx tsc --noEmit`: baseline unchanged at 59 (one pre-existing error in `public-booking-dialog.tsx` just shifted line numbers, verified via stash).

**Gap, not covered by an automated test**: `createPublicBooking`'s new OTP-gate branches (missing token, mismatched phone, the race-condition re-check) have no test — there was no pre-existing test file for `createPublicBooking` itself to extend (it needs real DB fixtures the existing `public-booking-*.test.ts` files don't set up), and building that fixture harness from scratch was judged out of proportion to this ticket. Worth a follow-up test pass once this map's implementation lands for real.
