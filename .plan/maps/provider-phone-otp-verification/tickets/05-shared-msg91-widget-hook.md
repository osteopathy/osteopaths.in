---
type: task
blocked_by: [03]
undermined_by: []
assets: []
---

# Shared MSG91 widget hook + server-side verify function

## Question

Build the one reusable building block both sign-in (ticket 06) and the booking dialog (ticket 09) will consume, split per `docs/agents/frontend-development.md`'s `src/components/` (generic, no business vocabulary) vs `src/features/` (business logic) split:

- A script-loader mirroring `public-booking-payment.ts`'s `loadRazorpayCheckout` (module-level cached promise, browser guard, `<script src="https://verify.msg91.com/otp-provider.js">`, resolves once `window.initSendOTP`/`window.sendOtp` exist).
- A `createServerFn` returning `{ widgetId, tokenAuth }` read from `process.env.MSG91_WIDGET_ID`/`MSG91_TOKEN_AUTH` at call time, mirroring `createRazorpayRouteOrderFn`'s pattern in `src/features/payments/razorpay-route.functions.ts`.
- A hook (e.g. `useMsg91Widget`) wrapping `window.sendOtp`/`verifyOtp`/`retryOtp` and the `success`/`failure` callbacks from `window.initSendOTP({ widgetId, tokenAuth, exposeMethods: true, ... })`, exposing a small status machine (`idle → sending → verifying → verified | error`) and the widget's reported access-token on success.
- A server-side helper that calls MSG91's `POST control.msg91.com/api/v5/widget/verifyAccessToken` with `MSG91_AUTH_KEY` + the client-reported access-token, returning the confirmed phone number (or throwing) — this is the actual trust boundary; callers (ticket 06's sign-in exchange, ticket 09's booking gate) must call this server-side helper before trusting any "verified" claim from the client.

## Done when

The hook is usable standalone from both a sign-in-page context and the booking dialog's `Form`-based context without either needing to know about the other; the server-side verify helper is independently callable and covered by at least one test exercising both a confirmed-token and a rejected-token path (mocking MSG91's endpoint).

## Answer
