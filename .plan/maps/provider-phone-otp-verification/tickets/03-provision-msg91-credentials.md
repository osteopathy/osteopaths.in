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

**Progress:** All three values obtained and stored in local `.env` (gitignored, not committed); `.env.example` updated with all three variable names (no values). `MSG91_WIDGET_ID` was initially suspected to be a docs placeholder (it matched this conversation's own MSG91 integration-guide example verbatim); re-checked against the actual dashboard's widget ("SecureOTPWidgetUUGT" → Integration tab) and confirmed as the same value, and MSG91's *current* live docs placeholder was independently found to be a different string — so this is treated as the real, account-specific widget ID. Still needed: resolve the IP-security blocker above (ask MSG91 to disable it for this authkey, or decide on a static-IP proxy).

**Blocker discovered mid-ticket:** MSG91's account has "IP security" ON by default for the authkey, requiring server-request IPs to be whitelisted. This app deploys to Cloudflare Workers, which has no native fixed/static outbound IP on standard plans (Cloudflare's only static-egress-IP feature, Dedicated Egress IPs, is a Zero Trust/Enterprise product, not available to plain Workers `fetch()`; Cloudflare's published CDN IP ranges are inbound reverse-proxy ranges and unsuitable/unsafe to whitelist as an egress source). Decided approach: **ask MSG91 support/dashboard whether IP security can be disabled for this authkey** before building any proxy infrastructure. If MSG91 requires IP security to stay on, this ticket is blocked on standing up a static-IP proxy (self-hosted VPS/Cloudflare Tunnel, or a paid service like QuotaGuard/Fixie) and routing the `verifyAccessToken` server call through it — not yet decided, since the ask-MSG91-first path hasn't been tried.

## Done when

Working MSG91 credentials exist for at least a development environment, are recorded in `.env.example` (names only, no real secrets committed), and the actual values are in the human's local `.env` / deployment secrets. IP security is either disabled for the authkey, or a static-IP proxy path is chosen and its egress IP is whitelisted instead. The `verifyAccessToken` endpoint's exact expiry/rate-limit behavior (undocumented in MSG91's public docs as of this map's charting) is confirmed against the MSG91 dashboard's own generated integration snippet and noted in the Answer.

## Answer

All three credentials obtained and stored in local `.env` (gitignored): `MSG91_WIDGET_ID`, `MSG91_TOKEN_AUTH`, `MSG91_AUTH_KEY`. `.env.example` documents the three names with no values. The widget ID was double-checked against the dashboard's own widget ("SecureOTPWidgetUUGT" → Integration tab) rather than trusted from a first paste, since it initially matched this conversation's own docs example text.

**IP-security blocker resolved by disabling it**, not by finding a static-IP path: MSG91's IP security is now turned off for this authkey, since Cloudflare Workers has no viable fixed-egress-IP option on standard plans and no static-IP proxy has been built. This is a deliberate, human-made tradeoff, not a permanent fix — **the authkey is currently reachable from any IP**, which is a weaker security posture than the default. Re-enabling IP security (paired with a static-IP proxy, per the options this ticket surfaced) is a reasonable follow-up if this map's implementation later needs tighter security, but is not required to unblock the current effort.

Left unresolved, carried forward rather than blocking this ticket: the `verifyAccessToken` endpoint's exact expiry/rate-limit behavior was never confirmed against MSG91's dashboard-generated integration snippet (still undocumented in MSG91's public docs, per ticket 01's research). Whoever implements ticket 05 (shared MSG91 widget hook + server verify function) should pull that snippet from the dashboard at that point and confirm the behavior then, since it directly informs how that ticket's retry/expiry handling should work.
