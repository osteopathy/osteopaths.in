---
type: task
blocked_by: []
undermined_by: []
assets: []
---

# Provision MSG91 widget and API credentials

## Question

This is human-only setup work (HITL): sign up for / configure an MSG91 account and its OTP widget, and obtain the three credentials this effort needs:
- `widgetId` and `tokenAuth` — the client-facing widget config (still read server-side and handed to the client via a `createServerFn`, per the Razorpay precedent noted on the map; not `VITE_`-bundled).
- An `authkey` for server-side calls to `POST control.msg91.com/api/v5/widget/verifyAccessToken`.

Needed for both a development/test MSG91 environment and production. Document the exact env var names to add to `.env.example`: `MSG91_WIDGET_ID`, `MSG91_TOKEN_AUTH`, `MSG91_AUTH_KEY`.

## Done when

Working MSG91 credentials exist for at least a development environment, are recorded in `.env.example` (names only, no real secrets committed), and the actual values are in the human's local `.env` / deployment secrets. The `verifyAccessToken` endpoint's exact expiry/rate-limit behavior (undocumented in MSG91's public docs as of this map's charting) is confirmed against the MSG91 dashboard's own generated integration snippet and noted in the Answer.

## Answer
