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
