---
type: research
blocked_by: []
undermined_by: []
assets: []
---

# Session-minting approach for phone-verified sign-in

## Question

better-auth v1.6.23 ships a bundled `phoneNumber` plugin, but it assumes better-auth itself originates and verifies the OTP (`sendOTP`/`verifyOTP` hooks). In this design, MSG91's widget originates and verifies the OTP entirely client-side; our backend only round-trips the widget's access-token through MSG91's `verifyAccessToken` API to confirm it. Given that, what's the correct, supported way to mint a real better-auth session for the resolved user once our server has independently confirmed the phone is verified?

Investigate better-auth's public/internal APIs (`auth.api.*`, `internalAdapter`, or any documented "credential-less sign-in" / custom session-creation path) for v1.6.23 specifically, and determine:
- Can this be done through `auth.api` public surface, or does it require reaching into `internalAdapter`/lower-level APIs?
- Is there a supported pattern for "I've verified this out-of-band, mint a session" that doesn't require pretending to be the `phoneNumber` plugin's own OTP flow?
- Whether adopting the bundled `phoneNumber` plugin anyway (configuring its `sendOTP` to no-op since MSG91 already sent it, and `verifyOTP` to call MSG91's `verifyAccessToken` instead of checking a stored code) is viable and simpler than hand-rolling, or whether that fights the plugin's assumptions in a way that's worse than a custom approach.
- Whatever `tanstackStartCookies` (the last plugin in `src/lib/auth.ts`) requires to correctly finalize a session created this way.

## Done when

A concrete, named API call sequence (or plugin configuration) is settled — specific enough that ticket 06 (sign-in phone+OTP flow) can implement it without further investigation, and it's confirmed to work with this repo's exact better-auth version and existing plugin stack (`organization`, `tanstackStartCookies`).

## Answer
