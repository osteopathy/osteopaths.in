# WhatsApp and email notifications

The full list of messages, with each message's WhatsApp template, email draft, variables and where it would fire from, lives in the code at `src/features/platform/notifications-plan/data.ts` and is shown at `/notifications-plan`. That page lets you choose what goes in the first release and which channels each message uses, then export the templates and a JSON file for building. This note records the decisions and rules around it.

## Decided with the user (2026-10-03)

- **First release:** every "Must have" message, which is 16 of the 41. That includes the provider-booked-it message to the patient, the admin "application waiting" message, the provider's application approved and not approved messages, and the event registration messages.
- **Channels:** WhatsApp and email for every message, switched on or off per message.
- **Branch:** the multi-service branch.
- **Saved in the browser:** the page keeps choices, filters and per-message notes in localStorage, and puts the notes in the JSON export.

## Rules for people in several Services

- **One per Service:** a message about one booking, application or event names the Service, for example "Dr. Rishi Raj Singh (Osteopathy)".
- **One per person:** the morning agenda, weekly summary, unanswered-requests nudge, Inbox digest, account change notices and login codes go once to the person and list all their Services. Never once per profile.
- **Admins:** "new application waiting" goes to the admins of the Service it is for. Feedback and delivery failures go to the platform owners.
- **Shared by every Service:** WhatsApp templates and the sending number. Service wording comes from variables, not separate templates.
- **Time zones:** each message uses the zone of the profile it is about. **Open:** which zone a one-per-person morning message uses when a person's Services are in different zones. Suggested: the zone of their first appointment that day.

## What has to exist before it can ship

- **A send function:** one place that takes a message id, a person and variables, and sends on WhatsApp (MSG91) and email. It records each attempt and its result, so failures can be seen and retried. The cross-cutting work: opt-in and consent, per-message and per-Service on/off, and quiet hours.
- **Templates approved:** every WhatsApp message needs an approved template through MSG91 before anything can be sent. Approval takes time, so submit the first-release templates early. The page's "Copy WhatsApp templates" button produces them.
- **Email sender:** a sending domain verified with the email provider. MSG91 email is the first choice, with Cloudflare Email Sending as the later option (see the person and service profiles plan).
- **A scheduled job:** needed for the 24-hour and 2-hour reminders, the agenda, the unanswered-requests nudge, the weekly summary and the Inbox digest.
- **Event registration:** nothing creates an event registration today, so the event messages in the first release depend on that feature being built first.
- **Consent wording:** a WhatsApp consent line on the booking form for the patient, and on sign-up for the provider.

## Not decided

- Whether patient-side cancel and reschedule screens will exist. If they do, provider messages for "patient cancelled" and "patient rescheduled" join the list.
- Whether the feedback request after a visit is sent at all, since WhatsApp is likely to class it as marketing.
