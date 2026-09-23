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

Built as:

- `src/lib/server/msg91.ts` — `getMsg91WidgetConfig()` (reads `MSG91_WIDGET_ID`/`MSG91_TOKEN_AUTH` at call time, mirrors `src/lib/server/razorpay.ts`'s `getRazorpayConfig`) and `verifyMsg91AccessToken(accessToken)` — the actual trust-boundary helper, POSTs to MSG91's `verifyAccessToken` endpoint with `MSG91_AUTH_KEY` and returns the confirmed phone, throwing on any non-success response. Plain functions, no `createServerFn` wrapper here (mirrors `razorpay.ts`'s layering) — meant to be imported directly by ticket 06/09's own server-side handlers, not called over the wire on its own.
- `src/features/otp/functions.ts` — `getMsg91WidgetConfigFn`, the one `createServerFn` the client actually needs (to fetch `{widgetId, tokenAuth}` before initializing the widget).
- `src/features/otp/msg91-widget.ts` — `loadMsg91WidgetScript` (script loader, mirrors `loadRazorpayCheckout`'s cached-promise pattern) and `initializeMsg91Widget` (calls `window.initSendOTP` exactly once per page with `exposeMethods: true`).
- `src/features/otp/use-msg91-widget.ts` — `useMsg91Widget()` hook: `idle → sending → otp_sent → verifying → verified | error` status machine wrapping `sendOtp`/`verifyOtp`/`retryOtp`, exposing `verifiedAccessToken` on success. No dependency on sign-in or booking vocabulary — usable standalone from either.

Placed under `src/features/otp/` rather than `src/components/`: per `docs/agents/frontend-development.md`'s reuse rule ("earned by multiple real callers," not by superficially looking generic) — this repo's own precedent for `loadRazorpayCheckout` keeps script-loading mechanics inside a feature file rather than `src/components/`, and OTP verification carries a real business rule (the trust-boundary check), not just presentation. `src/features/otp/` is its own small vertical slice since it's genuinely cross-cutting (used by both sign-in and booking, in different feature areas).

**Tested**: `src/lib/server/msg91.test.ts` covers `getMsg91WidgetConfig` (present/missing) and `verifyMsg91AccessToken` (confirmed-token success, rejected-token failure, missing-authkey failure) by stubbing `fetch` — 5/5 passing. `npx tsc --noEmit`: baseline unchanged at 59 errors, none in the new files. Full suite: 182/183 passing (1 pre-existing flaky timeout in an unrelated styleguide test, confirmed to pass cleanly in isolation — not caused by this change).

**Flagged as unverified, carried forward** (both noted inline in the code): (1) `verifyMsg91AccessToken`'s exact request/response JSON shape follows MSG91's common v5 convention but was never confirmed against a live call or the dashboard's generated snippet — ticket 03 already flagged this as outstanding. (2) `initializeMsg91Widget` treats the widget config's top-level `success` callback as "initialization complete," since MSG91's docs don't document a distinct ready signal separate from OTP-verification success — this is an assumption that needs verifying against a real widget once live credentials/a real phone are available to test with (not possible in this environment).
