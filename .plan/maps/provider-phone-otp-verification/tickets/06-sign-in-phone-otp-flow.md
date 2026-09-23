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
