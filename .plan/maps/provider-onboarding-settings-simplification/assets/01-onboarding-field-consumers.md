# Onboarding fields and what depends on each

Measured 2026-10-02 from the code on branch `claude/multi-service-ticket-06-acceptance`. Every claim below was checked against source, not recalled. Asset for [Map What Each Onboarding Field Feeds](../tickets/01-what-each-onboarding-field-feeds.md).

## How to read it

- **52 answerable fields**, counting each member of a repeating list once and the detailed weekly schedule as one. (The map's earlier "roughly 70" was a loose count that included grouping containers; this table replaces it.)
- **Required**: `Yes` always; `If shown` only when a condition shows it; `If added` only when the applicant adds an item to that list (no list is required to be non-empty, so an applicant can skip every list).
- **Hideable**: the field, or its whole list, is on the 17-key whitelist a Service can already hide (`HIDEABLE_ONBOARDING_FIELDS` in `onboarding-overrides.ts`).
- **Reviewer sees**: rendered on the admin application-review screen (`admin/services/applications.tsx`). `-` means loaded or stored but not shown.
- **Public profile / Directory / Booking**: `Yes` means a screen or server path reads it. Directory means the hub and per-Service directory cards and their filters.
- **Edited later on**: the settings page that edits the same data after approval. `Nowhere` means no editor exists.

## The table

| # | Step | Field | Required | Hideable | Reviewer sees | Becomes | Public profile | Directory | Booking | Edited later on |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 About you | Profile photo | Yes | No | - | Provider photo | Yes | Card avatar | - | Public details |
| 2 | 1 | Full name | Yes | No | Yes | Account name (new accounts only), application, and the seed for the username | Yes, as the account name | Via the username only (cards show the clinic name or `@username`) | - | Nowhere (a signed-in applicant's typed name is stored only on the application) |
| 3 | 1 | Practice or clinic name | No | Yes | - | Provider and primary Practice location name | Yes | Card title | - | Public details |
| 4 | 1 | Email address | Yes | No | Yes | Application email; must equal the signed-in account's email | - | - | - | Account, not settings |
| 5 | 1 | Professional introduction | No | No | Yes (bio) | Provider description | Yes | Card (2 lines) | - | Public details |
| 6 | 2 Practice & experience | Current professional status | Yes | Yes | - | Provider | - | - | - | Public details |
| 7 | 2 | Stage of training | If shown | Yes | - | Provider | - | - | - | Public details |
| 8 | 2 | Professional role | Yes | Yes | - | Provider | - | - | - | Public details |
| 9 | 2 | Practice setting | If shown | Yes | - | Provider | - | - | - | Public details |
| 10 | 2 | Practice model | If shown | Yes | - | Provider | - | - | - | Public details |
| 11 | 2 | Areas of practice | No | Yes | - | Provider | - | - | - | Public details |
| 12 | 2 | Clients you work with | No | Yes | - | Provider | - | - | - | Public details |
| 13 | 3 Location & contact | Street address | Yes | No | - | Provider address and the primary Practice location | Yes | - | Yes | Locations |
| 14 | 3 | Country | Yes | No | Yes | same | Yes | Card and filter | Yes | Locations |
| 15 | 3 | State | Yes | No | Yes | same | Yes | Card and filter | Yes | Locations |
| 16 | 3 | City | Yes | No | Yes | same | Yes | Card and filter | Yes | Locations |
| 17 | 3 | Postal code | No | No | - | same | Yes | - | Yes | Locations |
| 18 | 3 | Public contact phone | Yes | No | Yes (as Phone) | Provider contact phone and the location's phone | Yes | - | Yes (contact) | Public details, Appointment booking |
| 19 | 3 | Public contact email | Yes | No | - | Provider contact email | Yes | - | Yes (contact) | Public details |
| 20 | 3 | WhatsApp number | No | Yes | - | Provider | - | - | Yes (WhatsApp handoff) | Public details, Appointment booking |
| 21 | 3 | Years in practice | Yes | Yes | Yes | Provider | Yes | Card | - | Public details |
| 22 | 3 | Approximate clients seen | Yes | Yes | - | Application row only; never copied to the provider | - | - | - | Public details (a separate stat, not this value) |
| 23 | 4 Availability | Availability setup | Yes | No | - | Decides which of 24 to 27 appear | - | - | - | - |
| 24 | 4 | Opens at (simple mode) | If shown | No | - | Schedule windows | Yes (hours line) | - | Yes | Availability |
| 25 | 4 | Closes at (simple mode) | If shown | No | - | Schedule windows | Yes | - | Yes | Availability |
| 26 | 4 | Working days (simple mode) | If shown | No | - | Schedule windows | Yes | - | Yes | Availability |
| 27 | 4 | Weekly schedule (detailed mode) | If shown | No | - | Schedule windows | Yes | - | Yes | Availability |
| 28 | 4 | Time zone | No (defaults) | No | - | Provider | Yes | - | Yes | Availability |
| 29 | 4 | Buffer before (min) | No (0) | No | - | Provider | - | - | Yes | Nowhere |
| 30 | 4 | Buffer after (min) | No (0) | No | - | Provider | - | - | Yes | Nowhere |
| 31 | 4 | Appointment booking link | No | Yes | - | Provider | Yes | - | - | Public details, Appointment booking |
| 32 | 4 | Google Maps link | No | Yes | - | Provider and primary Practice location | Yes | - | - | Locations |
| 33 | 5 Services & presence | Service name | If added | No (list) | Yes (names only) | Offering, enabled at the primary location, added after an always-created default offering (see below) | Yes | - | Yes | Offerings |
| 34 | 5 | Service description | No | No | - | Offering | Yes | - | Yes | Offerings |
| 35 | 5 | Service duration | If added | No | - | Offering | Yes | - | Yes | Offerings |
| 36 | 5 | Service currency | If added | No | - | Offering | Yes | - | Yes | Offerings |
| 37 | 5 | Service price | If added | No | - | Offering | Yes | - | Yes | Offerings |
| 38 | 5 | Testimonial: client photo | No | Yes (list) | - | Testimonial | Yes, only with a message | - | - | Nowhere |
| 39 | 5 | Testimonial: client name | If added | Yes | - | Testimonial | Yes | - | - | Nowhere |
| 40 | 5 | Testimonial: message | If added | Yes | - | Testimonial | Yes | - | - | Nowhere |
| 41 | 5 | Video testimonial: client name | If added | Yes (list) | - | Testimonial | **Never rendered** | - | - | Nowhere |
| 42 | 5 | Video testimonial: video upload | If added | Yes | - | Testimonial video URL | **Never rendered** | - | - | Nowhere |
| 43 | 5 | Social link: platform | If added | Yes (list) | - | Social link | Yes | - | - | Nowhere |
| 44 | 5 | Social link: URL | If added | Yes | - | Social link | Yes | - | - | Nowhere |
| 45 | 6 Credentials | Credential name | If added | Yes (list) | Yes (titles only) | Credential | Yes, if public | - | - | Credentials |
| 46 | 6 | Credential description | No | Yes | - | Credential | Yes | - | - | Credentials |
| 47 | 6 | Credential issuer name | If added | Yes | - | Credential | Yes | - | - | Credentials |
| 48 | 6 | Credential issuer website | No | Yes | - | Credential | Yes | - | - | Credentials |
| 49 | 6 | Credential issue date | No | Yes | - | Credential | Yes | - | - | Credentials |
| 50 | 6 | Credential expiry date | No | Yes | - | Credential | Yes | - | - | Credentials |
| 51 | 6 | Credential supporting documents (up to 5) | If added | Yes | **No: loaded, never rendered** | Credential; **only the first file is kept** | - | - | - | Credentials |
| 52 | 6 | Show credential on public profile | No (default yes) | Yes | - | Credential | Controls #45 to #50 | - | - | Credentials |

## Things that are not fields but are part of the first run

- **Phone verification (step 1).** Required: Next is disabled until it is done and submit is blocked without it. It verifies the account's private login number, attaches it to the account, and is not part of the application payload. It is deliberately separate from #18, so an applicant gives two phone numbers.
- **Account creation.** A new applicant also sets a password and confirms it at submit (at least 8 characters). A signed-in applicant skips this.
- **A hidden service field** (#0, not asked) carries the Service slug.

## What a reviewer actually sees

The review screen shows: applicant name, email, phone, years of experience, city/state/country, the bio if present, the names of the services offered, the titles of the credentials, and status and date. That is **10 of the 52 fields** (#2, #4, #5, #14, #15, #16, #18, #21, #33, #45). The query also loads the support email and the full credential records, but the screen renders neither the support email nor any credential evidence.

Consequence: the required **credential evidence upload (#51) cannot be opened from any admin screen**, and nothing under `src/features/admin` references it.

## What a client needs in order to book

A booking needs three things: a Practice location (created from the address, #13 to #16), at least one Offering enabled at that location, and Schedule windows at that location (from availability, #23 to #27).

- **The Offering is always supplied.** Every provider gets a default offering created first, whatever the applicant lists: "Osteopathy Consultation", 60 minutes, price 0, INR (`onboarding-offerings.ts`). So the services list (#33 to #37) is optional in practice, and booking's "offerings missing" state is not reachable from onboarding.
- **The default's name is hardcoded for every Service.** A physiotherapy or naturopathy provider gets an offering called "Osteopathy Consultation". This is a leftover from before multiple Services, noted here because it affects any plan that makes the services list optional: the default would be what clients see.
- **The Schedule window is the one that can be missing.** Hours are written only if some were entered, and the detailed schedule lets an applicant enter none. A provider who picks the detailed schedule and adds no hours is approved and takes no bookings. The default path (simple mode) requires opening time, closing time and at least one working day, so it always yields windows.
- **The location is always supplied.** The address fields are required, and the primary Practice location is created from them.

## What the directory needs to list a provider

Only that the provider row is `active` and `public` and its Service is `active` or `retired`. Creation sets both, so a provider appears in the directory the moment the row exists. Nothing checks completeness. Country, state and city (#14 to #16) feed the filters.

## Fields with no consumer at all

Collected, stored, and read by no public screen, no booking path and no admin screen:

- #6 Current professional status, #7 Stage of training, #8 Professional role, #9 Practice setting, #10 Practice model, #12 Clients you work with. All are editable later on Public details; none is rendered anywhere. Within the form, #6 decides whether #7, #9 and #10 appear.
- #22 Approximate clients seen. Stored on the application only, never reaching the provider.
- #11 Areas of practice has **one** consumer: the subtitle shown for a provider in the provider-to-provider inbox.

## Fields that can never be edited after onboarding

Nowhere in the app can these be changed once submitted: **social links** (#43, #44), **testimonials** (#38 to #40), **video testimonials** (#41, #42) and **buffer before/after** (#29, #30). Their tables are written only by the onboarding server. The Testimonials page is an empty stub ("Testimonial management is not available yet"), and the settings list links to it.

## Collected but never shown

- Video testimonials (#41, #42): the upload is required per item, stored, loaded by the public profile query, and never rendered, because the page shows only testimonials that have a message.
- Credential evidence (#51): required per item, up to five files accepted, **only the first kept**, and not shown to the reviewer.

## The same thing asked more than once

- **Email**: #4 must equal the signed-in account's email, so it is never a real choice, and #19 asks for a public contact email, usually the same.
- **Phone**: the verified login number and #18 public contact phone.
- **Within settings**: the contact phone (#18), WhatsApp (#20) and booking link (#31) are each editable on two settings pages, Public details and Appointment booking.
- **Name**: for an already-signed-in applicant, the typed full name (#2) is not saved to their account, so it can differ from the name shown publicly.

## What a Service can already hide

17 top-level fields: #6 to #12, #3, #20, #21, #22, #31, #32, and the four lists (testimonials, video testimonials, credentials, social links). Identity, contact, address, availability and services cannot be hidden. This list is the platform's own record of which fields downstream code copes without, so it is the safest starting point for "optional in practice".
