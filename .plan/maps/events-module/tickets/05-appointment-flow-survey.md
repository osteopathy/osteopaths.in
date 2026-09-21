---
type: research
blocked_by: []
---
# Survey the Appointment Booking Flow and Public-Page Conventions

## Question

Event registration should feel like booking an appointment, and events need a public page. Map how the appointment flow is built so the specification can say what to mirror and what to reuse.

Cover: the public booking dialog and its server (`public-booking-dialog.tsx`, `public-booking.server.ts`, `public-booking.form.ts`), how a guest is identified without an account, replay and idempotency handling, the WhatsApp handoff, how the provider is notified (inbox, notifications), the provider-side appointments page and status changes, and the client cancellation cutoff. Also cover how public pages such as articles (`/articles/$articleId`) are routed, titled and made shareable, and how the `/$service` routing treats a new top-level public path like `/events/<slug>`.

## Done when

A findings note lists each piece of the flow with its file, whether an event registration can reuse it directly, adapt it, or needs something new, and flags any routing collision for a top-level `/events/<slug>`.

## Answer

Event registration can reuse the booking dialog's shell and copy several of its patterns, but three whole pieces are new: capacity and a waitlist, any way to tell a guest anything, and guest self-cancel. The full findings, with `path:line` evidence, are on branch `research/events-appointment-flow` (commit `e061931`), in `.plan/research/events-appointment-flow.md`.

**Reuse directly:** the dialog shell (`ResponsiveFormOverlay`, `Form`, `useFormServerMutation`). The dialog itself is appointment-shaped and must be adapted.

**Copy as patterns:** the split between a static server-function schema and a dynamic dialog field builder; one idempotency key per dialog session, with a unique-index side table and the lookup done inside the transaction; the transaction shape (validate, check, re-check right before the insert, insert); the `allowedTransitions` whitelist; the provider list, filter and status-transition pattern; and the articles route and SEO helper (`articleDetailSeo` and the sitemap entries) as the template for a public event page. The wa.me handoff is built entirely in the browser, so it adapts easily.

**New work:**
- Count-based capacity and a waitlist. `current_registrations` is never written.
- Any delivery channel. The codebase and `package.json` contain no email, SMS or push sender (re-checked). The `notifyVia` setting is disabled in the UI, the Notifications page is an empty state, delivery-attempt rows are inserted but never processed, and the inbox is user-to-user, so it cannot reach a guest.
- Telling a registrant about a status change. Nothing does this for appointments either.
- Guest self-cancel. The cancellation cutoff exists only as a refund threshold; no client cancel path exists and `withdrawn` is never set.
- Per-role permissions, event sitemap entries and OG images.

**Schema gaps:** `event_registration.user_id` and `registrant_email` are both non-null, and registrations have no unique or idempotency key.

**Defects not to copy from appointments:** a provider cancel from the UI sends no reason, so it is treated as a client cancel for refunds; the status transition is a non-transactional read-then-write; and there is no rate limiting or verification anywhere (`bookingVerificationMode` is not enforced).

**Routing.** Structurally `/events/<slug>` should not collide, because a static prefix beats `/$service`, as `/articles/$articleId` does; this is inferred, not run, so it needs a test. Names can collide, and nothing guards against it. Username validation and admin Service creation only reject an existing Service slug (re-checked: there is no generic reserved-word list), so a Service or username called `events` is possible and would shadow paths. A bare `/events` would be treated as a username profile with the site chrome hidden unless it is added to the static-sibling list in `provider-access.ts` and given its own route. `/$service/events` is already the provider events dashboard, which is a different path but has no username branch.

**Other findings:** profile event cards are plain articles with no link or button, and the profile response has no capacity, registration-open or deadline fields. `SITE_ORIGIN` is hard-coded to `http://localhost:3000` in five files (re-checked). Atomicity of the capacity check rests on a code comment claiming libsql `BEGIN IMMEDIATE`, which could not be verified against the Turso remote.
