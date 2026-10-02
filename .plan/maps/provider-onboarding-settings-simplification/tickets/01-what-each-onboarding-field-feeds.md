---
type: task
blocked_by: []
claimed_by:
---
# Map What Each Onboarding Field Feeds

## Question

Ticket 02 has to decide which onboarding fields an application can drop, and it cannot decide that without knowing what each field is *for*. This is the fact-gathering that unblocks it: for every field in onboarding, what depends on it?

Onboarding has 52 answerable fields across six steps (charting estimated "roughly 70"; the answer below corrects it) (`src/features/osteopathy/onboarding.form.ts`, grouped by the step list in `src/routes/$service/onboarding.tsx`). For each one, find every consumer and record it. The consumers to check:

- **The application itself.** What the admin application-review screen (`src/features/admin/services/applications.tsx` and its server) actually displays, so "what a reviewer sees" is measured and not assumed.
- **The provider record.** What `onboarding.server.ts` and the admin approval path (`applications.server.ts`) write to the provider row, and what is only stored in the application's draft columns (`providerProfileDraft`, `servicesOffered`, `credentials`).
- **The public profile and directory.** Which fields the public profile renders, and which the directory search and its country/state/city filters need in order to list a provider at all.
- **Booking.** What a provider must have before a client can book: an offering, a Practice location, a Schedule window. Which onboarding fields create those.
- **Verification and trust.** Credentials, phone verification, email: what each is used to establish.

Also record which fields have **no consumer** (collected, never read), which are **required** by their field definition versus merely asked, and which are **per-Service hidden** today through the overrides in `onboarding-overrides.ts`.

This is a task, not a decision: nothing here is to be decided, only to be found and written down so ticket 02 can decide against evidence.

## Done when

A table lists every onboarding field with its step, whether it is required, and each consumer found, with file paths. Fields with no consumer are flagged. The admin review screen's displayed fields are listed exactly. The fields a provider needs before a client can book are listed exactly. The table is linked from this ticket as an asset, and the answer states the three things ticket 02 most needs: which fields a reviewer actually looks at, which a live public profile cannot do without, and which can be dropped from the first run with no consumer affected.

## Answer

Done. The full table is [Onboarding fields and what depends on each](../assets/01-onboarding-field-consumers.md): 52 fields, each with its step, whether it is required, whether a Service can hide it, whether a reviewer sees it, what it becomes, and which screens and settings page touch it. Everything in it was checked against source on 2026-10-02.

**Correction to charting.** Onboarding has **52** answerable fields, not "roughly 70". The earlier figure counted grouping containers. A typical applicant sees about 50, plus phone verification and, for a new account, a password and confirmation.

### The three things ticket 02 needs

**1. What a reviewer actually looks at: 10 of the 52 fields.** The admin review screen shows name, email, phone, years of experience, city/state/country, the bio, the *names* of the services, and the *titles* of the credentials. Nothing else. Photo, address street, every field in step 2, availability, social links and testimonials never reach the reviewer. The credential evidence upload is required per credential and loaded by the query, but **no admin screen can open it**.

**2. What a live profile cannot do without.**
- *Listing in the directory* needs nothing beyond the provider row, which is created `active` and `public` at approval. Country, state and city feed the filters. No completeness check exists, so a provider is listed the moment the row is created.
- *Taking a booking* needs a Practice location, an Offering, and Schedule windows. The location is always supplied by the required address. The **Offering is always supplied too**: a default "Osteopathy Consultation" (60 minutes, price 0) is created for every provider whatever they list. Only the **Schedule window** can be missing, and only if an applicant picks the detailed schedule and enters no hours. The default simple schedule always produces windows.
- So the floor for a *bookable* provider is a name, an address and hours. Contact phone and email are required by the form and shown to clients, but a booking does not fail without them. Everything else is optional in effect.

**3. What can leave the first run with no consumer affected.**
- **Nothing reads these anywhere:** current professional status, stage of training, professional role, practice setting, practice model, clients you work with (6 fields), and approximate clients seen, which is saved on the application and never copied to the provider. Only current professional status does anything, and only inside the form: it decides whether the stage of training, practice setting and practice model appear. All of them are already on the Service-hideable list.
- **Areas of practice** has one consumer, the provider inbox subtitle.
- **Video testimonials** are required per item, stored, loaded and **never rendered**, since the public profile shows only testimonials that have a message.
- **Credential evidence**: up to five files are accepted and **only the first is kept**.

### What this does to the settled direction

The direction is to move non-essential fields into a post-approval checklist that links to the existing settings pages, so each thing has one editor. That works for most fields, but the table shows **four groups cannot move**, because no editor exists after onboarding:

| Group | Fields | Why |
|---|---|---|
| Social links | 2 | Written only by onboarding; no settings form |
| Testimonials | 3 | Written only by onboarding; the Testimonials page is an empty stub ("not available yet") |
| Video testimonials | 2 | Same, and never shown publicly anyway |
| Buffer before and after | 2 | Read by booking; no settings field edits them |

A checklist item for any of these would point at a page that does not exist. Tickets 02, 07 and 09 must each handle this: build the missing editors (implementation work, not decided on this map), keep the fields in onboarding, or drop them. The settings list already links to the Testimonials stub, which is a ticket 03 matter too.

### Other findings the later tickets will want

- **Asked more than once.** Email is typed in step 1 but must equal the signed-in account's email, so it is never a real choice; a separate public contact email is also required. Two phone numbers are collected: the verified private login number and the public contact phone. Within settings, contact phone, WhatsApp and the booking link are each editable on two pages (Public details and Appointment booking).
- **A signed-in applicant's typed name is not saved to their account**; only a new applicant's becomes the account name. The two can differ from the name shown publicly.
- **The default offering's name is hardcoded "Osteopathy" for every Service**, so a physiotherapy or naturopathy provider gets an offering with that name. A leftover from before multiple Services; ticket 02 should know it before making the services list optional.
- **Seventeen fields can already be hidden per Service**, which is the platform's own record of what downstream code copes without. Identity, contact, address, availability and services cannot.
- **No list has to be non-empty.** An applicant can already skip services, testimonials, credentials and social links.
