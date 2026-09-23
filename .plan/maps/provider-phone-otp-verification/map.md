# Provider Phone+OTP Verification

## Destination

A spec (decision set) ready to hand off for implementation, covering two features built on MSG91's client-side OTP widget:

1. **Provider sign-in**: phone number + OTP becomes an *additional* way for an existing provider to sign in, alongside the current email/password flow. It does not create new accounts — a provider must already exist, and must self-serve add/verify a phone number from account settings before phone sign-in becomes usable for them.
2. **Booking verification**: each provider can opt in (per-Service-provider toggle, reusing the already-declared but unwired `serviceProviderTable.bookingVerificationMode` enum) to require a customer to verify their phone via the same MSG91 widget before a public booking can be submitted. The booking dialog's existing phone field becomes the OTP-widget-driven identifier directly — no separate/duplicate phone entry. Verification happens before payment when payment is enabled. Verification is never persisted across bookings; every booking gets a fresh OTP challenge.

Both flows trust MSG91's server-side `POST control.msg91.com/api/v5/widget/verifyAccessToken` endpoint (authkey + the widget's client-reported access-token) to independently confirm a verification before the backend acts on it — a purely client-reported "verified" flag is not sufficient, since it's spoofable.

The map is done when every ticket below is resolved and nothing decision-shaped remains open; a following implementation pass builds it.

## Notes

- Domain/stack: TanStack Start/Router, React, better-auth v1.6.23 (drizzleAdapter over sqlite/turso), vertical-slice feature architecture (`src/routes/` is registration-only, feature logic lives in `src/features/<area>/<use-case>/`). Consult `docs/agents/frontend-development.md` and `docs/styleguide.md`.
- `userTable.phone` (nullable, no unique index) and `serviceProviderTable.bookingVerificationMode` (`"otp_required" | "no_otp"`, already fully plumbed through `provider-profile.server.ts`/`.functions.ts`, with a disabled placeholder switch at `profile-settings/form.ts:305` — `otpVerificationEnabled`, "OTP verification is coming soon") already exist; no migration needed to create these two, only to add what's missing (see ticket 04).
- `userTable.emailVerified` is **load-bearing in better-auth core** (sign-up, sign-in, email-verification flow, and account-linking security checks all read/write it as a strict boolean; no supported mechanism reshapes it into an enum). Do not touch its type or its semantics. A new, independent `phoneVerified` boolean is added alongside it — no single combined "verified" enum.
- `userTable.status` (`"verified" | "idle"`) is confirmed dead code (never written anywhere, only read for an admin list filter/badge) and is **explicitly left untouched** by this effort — out of scope, see below.
- `userApplicationTable.status` (the provider-onboarding review workflow, currently short-circuited to always auto-approve) is a distinct, pre-existing concern unrelated to verification — explicitly out of scope, see below.
- There was a prior attempt at phone+OTP auth (commit `e60f491`, later incidentally swept out by an unrelated checkpoint commit `0e16462` — not a deliberate rejection of its design). Build fresh; do not resurrect that branch/approach.
- Existing precedents to reuse rather than re-invent: `src/features/osteopathy/public-booking-payment.ts`'s `loadRazorpayCheckout` (pattern for loading a third-party script client-side, cached module-level promise); `src/features/payments/razorpay-route.functions.ts`'s `createRazorpayRouteOrderFn` (pattern for reading a third-party "public" key server-side via `process.env`, returned through a `createServerFn` rather than `VITE_`-bundled).
- MSG91 env vars introduced by this effort: `MSG91_WIDGET_ID`, `MSG91_TOKEN_AUTH` (client-facing widget config, still read server-side and handed to an already-scoped caller, per the Razorpay precedent), `MSG91_AUTH_KEY` (strictly server-only, used against `verifyAccessToken`).
- **Security tradeoff, not a permanent fix:** MSG91's IP security is currently disabled for this account's authkey. Cloudflare Workers has no native static/fixed outbound IP on standard plans (confirmed via research: Cloudflare's only static-egress-IP feature, Dedicated Egress IPs, is Zero Trust/Enterprise-only and not available to plain Workers `fetch()`), so rather than building a static-IP proxy (self-hosted VPS/Cloudflare Tunnel, or a paid service like QuotaGuard/Fixie), IP security was turned off entirely — meaning the authkey is currently reachable from any IP, not just this app's. Anyone doing a security review of this effort should know this was a deliberate, explicit tradeoff the user made, not an oversight. Re-enabling IP security behind a static-IP proxy remains a reasonable future hardening step, not required for this map to reach its destination.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Session-minting approach for phone-verified sign-in](tickets/01-session-minting-approach.md) — Use the bundled `phoneNumber` plugin with a no-op `sendOTP` and a `verifyOTP` that calls MSG91's `verifyAccessToken`; calling `auth.api.verifyPhoneNumber` then handles lookup, session creation, and cookie-setting entirely through the plugin's own public surface — no custom `internalAdapter` reach-in needed, just call it from inside a `createServerFn` handler so `tanstackStartCookies` has a live request to attach cookies to.
- [Provider settings: wire the OTP-verification toggle to `bookingVerificationMode`](tickets/08-wire-booking-verification-toggle.md) — Discovered the value was being discarded at three layers, not just the disabled form field (`normalizeUpdateInput`/`normalizeBookingInput` hardcoding `bookingVerificationMode: "no_otp"`, and `updateProviderBooking`'s DB write ignoring `input` entirely); fixed all three plus the form, so the toggle now really persists. `npx tsc --noEmit` baseline unchanged at 59 errors (verified before/after via stash).
- [Provision MSG91 widget and API credentials](tickets/03-provision-msg91-credentials.md) — `MSG91_WIDGET_ID`/`MSG91_TOKEN_AUTH`/`MSG91_AUTH_KEY` obtained and stored locally; widget ID double-checked against the actual dashboard rather than a first paste that matched this conversation's own docs example. Cloudflare Workers has no static-egress-IP option, so MSG91's IP security was disabled for this authkey as a deliberate tradeoff rather than building a proxy — see the Notes entry below on what this means going forward. `verifyAccessToken`'s exact expiry/rate-limit behavior is still unconfirmed against MSG91's dashboard snippet; carried to ticket 05.
- [Shared MSG91 widget hook + server-side verify function](tickets/05-shared-msg91-widget-hook.md) — Built `src/lib/server/msg91.ts` (config reader + the `verifyMsg91AccessToken` trust-boundary helper, plain functions mirroring `razorpay.ts`'s layering, no `createServerFn` wrapper) and `src/features/otp/` (the one public `getMsg91WidgetConfigFn`, a script-loader mirroring `loadRazorpayCheckout`, and the `useMsg91Widget()` status-machine hook) — placed as its own feature slice rather than `src/components/`, since it carries a real business rule (the trust boundary) and reuse is earned by its two real callers (sign-in, booking), not by superficially looking generic. 5/5 new tests passing, `tsc` baseline unchanged at 59, full suite 182/183 (one pre-existing flaky timeout, confirmed unrelated). Two assumptions flagged inline in code as unverified against a live widget: `verifyAccessToken`'s exact request/response shape, and treating the widget config's top-level `success` callback as "initialization complete."

## Not yet specified

- Anti-abuse/rate-limiting strategy for repeated OTP sends (per phone, per session, per IP) — MSG91 may handle some of this itself; unclear how much backend-side throttling is also needed. Revisit once ticket 05 (shared widget hook) surfaces what MSG91's dashboard/API actually exposes.
- Who bears MSG91's per-OTP send cost and whether there's a usage cap/budget concern once booking-side OTP is opt-in per provider — a business question, not yet sharp enough to ticket.
- Whether the booking OTP gate applies when `bookingDeliveryMode` is `wa_redirect`-only (WhatsApp handoff, no platform persistence) — the gate's interaction with delivery mode hasn't been examined yet.

## Out of scope

- Retiring or repurposing `userTable.status` — confirmed dead code, but left exactly as-is; not part of this effort.
- Consolidating/cleaning up `userApplicationTable.status` (or moving onboarding-application-validity tracking onto `serviceProviderTable`) and fixing its always-auto-approve quirk — a distinct, pre-existing concern; raise as its own future wayfinder map if pursued.
- Phone+OTP as a way to *create* a new provider account (signup) — only sign-in for an existing provider is in scope; new accounts keep going through the existing onboarding flow.
- Reusing/resurrecting the reverted `e60f491` phone-auth attempt's code.
