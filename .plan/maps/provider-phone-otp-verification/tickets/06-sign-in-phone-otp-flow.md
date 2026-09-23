---
type: task
blocked_by: [01, 04, 05]
undermined_by: []
assets: []
---

# Sign-in page: phone+OTP as an alternative method

## Question

Add a phone/OTP method to `src/routes/sign-in.tsx` alongside the existing email/password `Form`, per ticket 01's settled session-minting approach and ticket 05's shared widget hook. A tab or toggle switches between "email" and "phone" methods; the phone method drives `useMsg91Widget` directly (not the generic schema-driven `Form`, since OTP entry is stateful/widget-driven).

On verified success, call a new server function (e.g. `signInWithVerifiedPhoneFn`) that: re-validates the access-token server-side via ticket 05's `verifyAccessToken` helper, looks up `userTable` by the confirmed phone (a user with no matching phone on file gets a clear "no account found for this number — add a phone number from settings first" error, per the map's sign-in-only scope), and mints a session using ticket 01's settled approach.

## Done when

An existing provider who has already verified a phone number (ticket 07) can sign in using only phone + OTP, lands in the same authenticated state as an email/password sign-in, and a provider with no phone on file gets a clear, actionable error rather than a silent failure or an implicit account creation.

## Answer

Simpler than the ticket assumed: **no custom `signInWithVerifiedPhoneFn` was needed at all.** Registering better-auth's `phoneNumber` plugin server-side automatically exposes `/phone-number/verify` through this repo's already-mounted `auth.handler` catch-all route (`src/routes/api/auth/$.ts`), and better-auth's own client library auto-generates a matching method — confirmed directly from the plugin's source JSDoc (`node_modules/better-auth/dist/plugins/phone-number/routes.mjs`): `auth.api.verifyPhoneNumber` server-side ↔ `authClient.phoneNumber.verify` client-side. So the sign-in page calls that client method directly, exactly mirroring how it already calls `authClient.signIn.email` for the email flow — no new server function, no new route.

- `src/lib/auth.ts`: registered `phoneNumber({ sendOTP: noop, verifyOTP, schema })`. `verifyOTP` round-trips the widget's access-token (arrives as the plugin's `code` param) through ticket 05's `verifyMsg91AccessToken`, then compares the confirmed phone against the submitted one via a new `normalizePhoneDigits` helper (added to `src/lib/server/msg91.ts` — deliberately not importing `booking-domain.ts`'s `normalizeBookingPhone`, since that would pull an osteopathy-feature-specific module into cross-cutting auth code; the two are the same trivial one-liner, duplicated on purpose for layering). `schema.user.fields` maps the plugin's default `phoneNumber`/`phoneNumberVerified` names onto this repo's real `phone`/`phoneVerified` columns (ticket 01's flagged caveat, now resolved). `signUpOnVerification` is deliberately omitted — confirmed from the plugin's own source (`routes.mjs` lines ~309-330) that omitting it makes an unrecognized phone number fall through to `FAILED_TO_UPDATE_USER` ("Failed to update user") rather than creating an account, exactly matching this map's sign-in-only scope, for free.
- `src/lib/auth-client.ts`: added `phoneNumberClient()`.
- `src/routes/sign-in.tsx`: added an email/phone tab switch (following this file's existing inline-logic style rather than extracting a `src/features/` slice, since the file itself was never structured that way to begin with - out of scope to refactor here). The phone tab drives `useMsg91Widget()` directly; on verified success it calls `authClient.phoneNumber.verify({ phoneNumber, code: verifiedAccessToken })`. The generic `"Failed to update user"` error (confirmed exact string from `@better-auth/core`'s error codes) is translated into "No account found for this number. Add a phone number from your account settings first." — any other error (e.g. `"Invalid OTP"`) passes through as-is.

**Tested**: `npx tsc --noEmit` baseline unchanged at 59 (no new errors in `auth.ts`, `auth-client.ts`, or `sign-in.tsx` - confirms the plugin config and the client method's inferred type both compile cleanly). Full suite 183/183. No new automated test added for the sign-in flow itself - it depends on a live better-auth session/request context and a real MSG91 verification round-trip, neither easily unit-testable without an integration harness this repo doesn't have yet; flagged as a follow-up alongside ticket 09's similar gap.

**Depends on ticket 07** to actually be usable end-to-end: a provider needs a verified phone on file before this flow can find them — until ticket 07 ships, every real attempt will hit the "no account found" path (correctly, by design).
