---
type: task
blocked_by: []
claimed_by:
---
# Map What Each Onboarding Field Feeds

## Question

Ticket 02 has to decide which onboarding fields an application can drop, and it cannot decide that without knowing what each field is *for*. This is the fact-gathering that unblocks it: for every field in onboarding, what depends on it?

Onboarding has roughly 70 field definitions across six steps (`src/features/osteopathy/onboarding.form.ts`, grouped by the step list in `src/routes/$service/onboarding.tsx`). For each one, find every consumer and record it. The consumers to check:

- **The application itself.** What the admin application-review screen (`src/features/admin/services/applications.tsx` and its server) actually displays, so "what a reviewer sees" is measured and not assumed.
- **The provider record.** What `onboarding.server.ts` and the admin approval path (`applications.server.ts`) write to the provider row, and what is only stored in the application's draft columns (`providerProfileDraft`, `servicesOffered`, `credentials`).
- **The public profile and directory.** Which fields the public profile renders, and which the directory search and its country/state/city filters need in order to list a provider at all.
- **Booking.** What a provider must have before a client can book: an offering, a Practice location, a Schedule window. Which onboarding fields create those.
- **Verification and trust.** Credentials, phone verification, email: what each is used to establish.

Also record which fields have **no consumer** (collected, never read), which are **required** by their field definition versus merely asked, and which are **per-Service hidden** today through the overrides in `onboarding-overrides.ts`.

This is a task, not a decision: nothing here is to be decided, only to be found and written down so ticket 02 can decide against evidence.

## Done when

A table lists every onboarding field with its step, whether it is required, and each consumer found, with file paths. Fields with no consumer are flagged. The admin review screen's displayed fields are listed exactly. The fields a provider needs before a client can book are listed exactly. The table is linked from this ticket as an asset, and the answer states the three things ticket 02 most needs: which fields a reviewer actually looks at, which a live public profile cannot do without, and which can be dropped from the first run with no consumer affected.
