# How much of the Service and provider app is appointment-shaped?

Research for ticket `.plan/maps/yoga-and-software-services/tickets/02-service-and-provider-app-extensibility.md`. Read-only investigation of the repo at the time of writing; all paths relative to the repo root.

## 1. What a Service row configures today

`src/db/schema/service/index.ts` (`serviceTable`):

| Column | Purpose |
|---|---|
| `name`, `slug` (immutable), `description` | Identity; slug is the `/$service/*` URL segment |
| `status` (`draft/active/retired/deactivated`) | Onboarding and public-listing lifecycle |
| `applicationReviewMode` (`manual/auto_approve`) | Profile approval strictness |
| `organizationId` | Hidden admin-scoping organization |
| `onboardingFieldOverrides` (JSON) | Hide onboarding fields and submit a default; whitelist `HIDEABLE_ONBOARDING_FIELDS` in `src/features/osteopathy/onboarding-overrides.ts` (careerStatus, studentStage, professionalRole, practiceContext, practiceModel, primarySpecialization, patientGroups, placeName, whatsappNumber, yearsOfExperience, patientsTreated, testimonials, videoTestimonials, credentials, socialLinks) |
| `defaultOffering` (JSON `{name, durationMinutes, price}`) | First Offering a new provider gets (fallback "<Service name> Consultation", 60 min, free) |
| `practiceSettings` (JSON list) | "Are you practicing?" options, seeded with clinic-flavoured defaults (`SEEDED_PRACTICE_SETTINGS`) |

Related per-Service tables: `serviceSpecializationTable`, `serviceStatDefinitionTable` (vertical-specific headline stats), `serviceCommunity*` (`community.ts`), `articleServiceTable`, `eventServiceTable` (events can be linked to many Services). Admin UI: `src/features/admin/services/` (`detail.tsx`, `service-defaults-card.tsx`, `onboarding-fields-card.tsx`, `service-settings.ts`, `lifecycle.ts`).

**There is no capability/module configuration on a Service row.** Nothing says "this Service has appointments / events / portfolio". A grep for `serviceSlug === ` / `"osteopathy"` literals in non-test source finds only: `src/routes/$service.tsx` (JSON-LD `isOsteopathy` wording), `src/integrations/better-auth/header-user.tsx` (`MENU_SERVICE = 'osteopathy'`), `src/features/platform/provider-value/index.tsx` (links). So no module is gated by Service today; every Service sees the whole app.

The provider row itself (`src/db/schema/service/provider/index.ts`, `serviceProviderTable`) is one table for all Services. It is mostly vertical-agnostic by its own comment, but has clinic-shaped parts: `street/city/state/supportPhone/supportEmail/yearsOfExperience` are `NOT NULL`; `careerStatus`, `studentStage`, `professionalRole` are enums with osteopathy values (`practicing_osteopath`, `retired_osteopath`); `patientGroups`; appointment booking policy columns (`approvalMode`, `bookingVerificationMode`, `bookingDeliveryMode`, `bookingPaymentMode`, buffers, `minimumBookingNoticeMinutes`, `maxAdvanceBookingDays`, `maxBookingsPerDay`, `opensAt/closesAt/workingDays`, `appointmentLocationMode`, `allowOfflineAppointments`); `paymentSettings` (cancellation cutoff, no-show refund).

## 2. Provider app structure and navigation

- Route shell: `src/routes/$service.tsx` (bare `/$service` is the public directory or a username profile; deeper paths render `ProviderAppShell`, `src/components/provider-app/provider-app-shell.tsx`). Child routes in `src/routes/$service/`: appointments, clients, inbox, settings, availability, location, offerings, events, articles, testimonials, credentials, page-content, public-details, appointment-booking, payments, analytics, notifications (Activity log), community, sponsorship, appearance, phone-number, presentation, about, onboarding(-status). `dashboard.tsx` redirects to `/$service/appointments`.
- Bottom tab bar: `src/components/provider-app/bottom-app-bar.tsx` renders the fixed `PHASE_ONE_PROVIDER_TABS` = appointments, clients, inbox, settings (`src/features/provider-app/navigation.ts`). Hard-coded, not Service-aware.
- Module catalogue: `PROVIDER_APP_MODULES` in `src/features/provider-app/types.ts` (clients, offerings, testimonials, events, articles, availability, inbox, community, notifications, analytics, public-details) with `PROVIDER_APP_MODULE_META` in `navigation.ts`. Note: `appointments`, `location`, `payments`, `page-content`, `credentials`, `appointment-booking` are NOT in this list. It is consumed only by the header dropdown (`src/integrations/better-auth/header-user.tsx`, which also hard-codes `MENU_SERVICE = 'osteopathy'`) and the marketing page `src/features/services/kaal-gyan-presentation-page.tsx`. It is a catalogue, not an enablement mechanism.
- Settings hub: `src/features/provider-app/profile-settings/index.tsx` is a static list of `SettingsLink`s in sections General (Profile, Locations, Availability), Practice Settings (Offerings, Preferences), Content (Articles, Events, Testimonials, Credentials & Certificates), Insights (Analytics, Activity Log), System Settings, then Sponsor/Feedback/Sign out. Copy is patient/clinic-flavoured ("Therapies and sessions you offer", "workshops and patient events"). Page content (`/$service/page-content`) is not even linked from this hub (it is reachable by route).
- Access: `src/features/provider-app/provider-access.server.ts` `requireOsteopathyProvider(headers, serviceSlug)` resolves (user, Service) to a provider, ignoring Service status. Used by 18 server files. Name is misleading but behaviour is Service-parameterised. This is the natural single chokepoint for a per-Service "module enabled" server check.
- Per-route guards live in `src/lib/provider-access.ts` (route predicates, `isPublicProviderEntryPath`, `shouldRequireProviderSession`).

## 3. Module-by-module table

Classification: **agnostic** = works unchanged for any Service; **appointment-shaped** = depends on appointment/Offering-booking/clinic data; **unclear** = data model fits but copy or defaults assume clinics.

| Module (route / feature dir) | Class | Evidence |
|---|---|---|
| Offerings (`offerings/`) | appointment-shaped | `serviceProviderOfferingTable` has `durationMinutes`, price; it is "what clients can book" (CONTEXT.md "Offering"); public profile gates "Book an appointment" on `offerings.length > 0` (`src/features/osteopathy/public-profile-page.tsx` `canBookOnline`). Default Offering is seeded on onboarding (`onboarding-offerings.ts`). |
| Appointments (`appointments/`) | appointment-shaped | Whole module; `db/schema/service/provider/appointment/*` (booking submission, delivery attempts, impact alerts). First tab. |
| Availability (`profile-settings/availability-page.tsx`, `availability-form.ts`) | appointment-shaped | Weekly hours, date overrides, buffers; feeds `opensAt/closesAt/workingDays` and booking slots. `weekly_hours.ts`, `date_wise_schedule.ts`. Weekly hours is a profile-approval must-have per `person-and-service-profiles` map. |
| Appointment booking preferences (`appointment-booking-page.tsx`) | appointment-shaped | approvalMode, OTP, handoff, notice, caps. |
| Locations (`locations/`, `/$service/location`) | appointment-shaped (by data); unclear for non-physical Services | `serviceProviderPracticeLocationTable`; tied to appointment location mode; public profile "Locations" section only when `locations.length > 1`. The provider row's `street/city/state` are NOT NULL, so every Service needs an address. Also a profile-approval must-have (place). |
| Clients (`clients/`) | appointment-shaped | `clients/server.ts` summarises appointments per client (`ClientAppointmentSummary`); client profile is "provider's private record" created by bookings. Could serve a yoga teacher CRM, but contents are appointment history. |
| Events (`events/`) | **agnostic** | `eventTable` + `eventOrganizerTable` + `eventServiceTable`; no appointment dependency. Provider UI (`events/index.tsx`, `form.ts`, `server.ts`) is a plain CRUD of title, type (workshop, seminar, certification...), format, start/end, venue, capacity, price, status, public flag. `server.ts` calls `requireOsteopathyProvider` and creates the lead-organizer row. DB already has sessions (`event/session.ts`, per-session venue, optional flag), registrations with payment, `attended`, `completed`, `certificateId` (`event/registration.ts`). **Gap: the provider-app Events screen does not yet expose sessions, registrations, attendance or certificates** (form has no session editing; `events-impl` map covers it). Copy says "patient events". |
| Articles (`articles/`) | agnostic | `articleProviderTable` + `articleServiceTable`; no appointment link. Public profile shows latest. |
| Page content (`page-content/`) | agnostic | `providerPageContentTable` + revision table (`db/schema/service/provider/page-content.ts`): `about`, `approach`, `faqs` (JSON, max 10), keyed by `serviceProviderId` with live-revision pointer. Limits in `page-content/constants.ts` (about/approach 2000 chars). Fixed three-slot shape; copy on the public page is osteopathy-flavoured ("The approach", "makes space for the whole picture"). |
| Credentials (`/$service/credentials`, `profile-settings/credentials-page.tsx`) | agnostic | `serviceProviderCredentialTable` (`credential.ts`): title, description, issuer, issuerUrl, validFrom/Until, evidenceUrl, isPublic, sortOrder; per provider. Generic enough for a yoga lineage or engineering certificate. Reviewers see documents. Public section titled "Training you can ask about". Not to be confused with event Certificates (CONTEXT.md). |
| Testimonials (`content/testimonials-page.tsx`) | unclear | Table `testimonial.ts` has `patientName`, kind text/video; public section "What patients remember", label "Patient voice". Data is agnostic; copy and field name are patient-shaped. |
| Social links (`content/social-links-section.tsx`) | agnostic | `social_link.ts`. |
| Public details / profile (`profile-settings/public-details-page.tsx`) | unclear | Core identity is agnostic (username, visibility, photo, bio) but includes patient/role/career fields from the onboarding schema. |
| Analytics (`analytics/`) | appointment-shaped | `analytics/server.ts` counts appointments (bookings, completed) and new clients only. |
| Payments (`payments/`, Razorpay connection) | appointment-shaped | `serviceProviderPaymentTable.appointmentId` is NOT NULL, FK to appointment; `payments/server.ts` joins appointments. Event registrations carry their own `paymentStatus`/`paymentTransactionId`, so Event money is a separate path (see events-module ticket 04, 06). Razorpay connection itself is account-level and reusable. |
| Coupons (`coupons/`) | appointment-shaped | Rendered inside `payments-page.tsx` (not its own route); coupon usage applies to appointment payments. |
| Activity log / notifications (`activity-log/`) | appointment-shaped | `build.ts` derives entries from appointment events; copy "Booking requests and changes to your Appointments". |
| Inbox (`inbox/`) | agnostic | User-to-user Connection/Conversation. |
| Community (`community/`) | agnostic | Per-Service room, membership derived from approval. Hidden for pending profiles per person-and-service-profiles map. |
| Sponsorship (`sponsorship/`) | agnostic | Platform contribution, no Service coupling. |
| System settings (appearance, phone-number) | agnostic | Per device / account. |
| Specializations, Stat definitions | agnostic | Already per Service. Public profile stat strip hard-codes "Total appointments" and "Years experience" as fallbacks (`directory.server.ts` `precomputedStats`) on top of per-Service stats. |

Summary: agnostic = Events (data layer), Articles, Page content, Credentials, Social links, Inbox, Community, Sponsorship, System settings, Specializations. Appointment-shaped = Offerings, Appointments, Availability, Booking preferences, Locations, Clients (as built), Analytics, Payments, Coupons, Activity log. Unclear = Testimonials, Public details, Events UI completeness.

## 4. How the public profile composes its sections

`/$username` is served by `src/routes/$service.tsx` (kind `"username"`), data from `getPublicProfile` in `src/features/osteopathy/directory.server.ts` (about lines 150-420), rendered by `src/features/osteopathy/public-profile-page.tsx` (211 lines, one monolithic component, no per-section registry).

Data fetched in a single `Promise.all`: active practice locations, ALL offerings, public credentials, testimonials, public social links, configured stats, appointment count, up to N articles, up to 3 upcoming public published events (via `eventOrganizerTable.isPubliclyListed`, `eventTable.status = published`, `isPublic`, `endsAt > now`). Then separately the live Page content revision (with a try/catch for a missing table, `isMissingPageContentTableError`). Returns `{provider, locations, offerings, credentials, testimonials, socialLinks, stats, pageContent, articles, events}`. Visibility also filtered by Service status (`DIRECTORY_VISIBLE_SERVICE_STATUSES`).

Rendered sections, each hidden when its data is empty: hero (with "Book an appointment" CTA when `offerings.length>0` and a contact exists; else a message "Online appointment requests are unavailable"), stats strip, `#services` (Offerings as a "treatment menu"), `#about` (Page content approach, years of experience, office hours, primary location, contact, social links), `#locations` (only if more than one), `#credentials`, `#testimonials`, `#journal` (articles and events together, events limited to 3, no registration CTA), `#faq` (Page content FAQs). Section label strings are in `sectionLabels` at line 12. Nav anchors are in the header (line 135). Copy is hard-coded osteopathy wording throughout (e.g. "A treatment menu with room for you", "What patients remember"); there is no per-Service copy.

SEO in `$service.tsx`: `createProfileJsonLd` emits `ProfilePage` + `Person` with `jobTitle` "Osteopath" or "<Service name> provider" (the only Service branch); `createFaqJsonLd` from Page content FAQs. No Event or CreativeWork JSON-LD. Sitemap: `src/routes/sitemap[.]xml.ts`.

## 5. Where Credentials and Page content live

- **Credentials**: provider-scoped table `service_provider_credential` (`src/db/schema/service/provider/credential.ts`), edited at `/$service/credentials` (`src/features/provider-app/profile-settings/credentials-page.tsx`), public rows (`isPublic`) shown in `#credentials`. Since the table hangs off `serviceProviderId`, credentials are already per (User, Service). Onboarding can hide the credentials field per Service via `onboardingFieldOverrides`.
- **Page content**: `service_provider_page_content` (+ `_revision`) in `src/db/schema/service/provider/page-content.ts`, edited at `/$service/page-content` (`src/features/provider-app/page-content/`), revisions give draft/live. Shape is fixed: `about`, `approach`, `faqs[]`. It would not hold structured, dated lists (projects, work history, skills) or per-day workshop descriptions. Decided by maps `provider-page-content` (5 tickets). Events have their own `fullDescription` and sessions with `materials`.

## 6. What it would take to hide or show modules per Service

Current state: nothing gates modules per Service; hiding must be built. Change points, in the order they bite:

1. **Data**: add a per-Service capability declaration, e.g. `serviceTable.enabledModules` JSON (`ProviderAppModule[]`), defaulting to everything for existing Services (osteopathy and any other row). This fits the existing pattern (`onboardingFieldOverrides`, `defaultOffering`, `practiceSettings` are all JSON columns edited in cards under `src/features/admin/services/`). Needs `service-settings.ts` validation, an admin card next to `onboarding-fields-card.tsx`, audit and versioned write (platform-admin-console rules).
2. **Module id list**: `PROVIDER_APP_MODULES` (`types.ts`) omits appointments, location, payments, page-content, credentials, appointment-booking; it must grow or be replaced by a capability list at the right granularity (e.g. `appointments` bundle = appointments + offerings + availability + locations + booking preferences + coupons + payments + activity log + analytics).
3. **Navigation**: `bottom-app-bar.tsx` and `navigation.ts` (`PHASE_ONE_PROVIDER_TABS`) hard-code Appointments and Clients tabs; `profile-settings/index.tsx` is a static link list; `header-user.tsx` has `MENU_SERVICE='osteopathy'` and a global module list. All must take the current Service's enabled set (the `$service` loader already loads `visibleServiceBySlugQueryOptions`; the root loader already provides the slug set).
4. **Routes**: `/$service/dashboard` redirects to `/appointments`; the landing tab must become the first enabled module. Each hidden module's route needs a `beforeLoad` guard (or a shared one in `$service.tsx` layout).
5. **Server**: `requireOsteopathyProvider` is the chokepoint (18 callers); extend with an optional `module` argument that throws when the Service disabled it. Without it, hidden screens would still be callable via server functions.
6. **Profile approval must-haves**: name, photo, place (address) and weekly hours (person-and-service-profiles map) are appointment-shaped; `serviceProviderTable` also has `street/city/state/supportPhone/supportEmail/yearsOfExperience` `NOT NULL`. A Service without appointments or physical places needs either relaxed must-haves per Service or nullable columns.
7. **Public profile**: `public-profile-page.tsx` and `getPublicProfile` fetch and render every section unconditionally; the "Book an appointment" CTA depends on `offerings`. Need a per-Service section list (and per-Service copy) and conditional queries; `precomputedStats` hard-codes "Total appointments"; JSON-LD `jobTitle` branch for osteopathy only.
8. **Onboarding/defaults**: `defaultOffering` fallback creates an Offering for every new provider (`onboarding-offerings.ts`); a no-appointments Service must be able to skip it. `SEEDED_PRACTICE_SETTINGS` is clinic-flavoured. `HIDEABLE_ONBOARDING_FIELDS` already supports hiding patient-ish fields.
9. **Copy/vocabulary**: "patients", "treatment", "Therapies and sessions you offer", "Patient voice", "workshops and patient events" appear in the Settings hub, events and testimonials UI and the public profile. Per-Service labels (or neutral wording) needed.
10. **Provider-app Events UI**: sessions, registrations, attendance and certificates exist in the schema (`src/db/schema/event/`) but the provider app Events screen is basic CRUD; that gap belongs to `events-impl`, but it determines whether Events is a usable base for a multi-day Yoga workshop without new aggregates.
11. **Admin**: `src/features/admin/services/detail.tsx` etc. Add the capabilities editor; consider whether the status lifecycle/Service-defaults cards should show only relevant settings.

## 7. Schema or navigation points that would need to become per-Service

Schema:
- `serviceTable`: new capability/module list (required); optionally per-Service public-profile section list and label/copy overrides; optional per-Service approval must-haves.
- `serviceTable.defaultOffering` (nullable already; need "no default Offering" distinct from fallback) and `practiceSettings` (already per Service; seed differs per Service).
- `serviceProviderTable` NOT NULL address/contact/years columns and osteopathy-valued enums (`professionalRole`, `careerStatus`, `studentStage`, `patientGroups`).
- `serviceProviderTestimonialTable.patientName` (naming only).
- Page content fixed shape (`about/approach/faqs`) if either new Service needs structured sections; Credentials and Events need no schema change for the basics.
- `serviceStatDefinitionTable` already per Service (use for Yoga/Software stats instead of hard-coded "Total appointments").

Navigation and UI:
- `bottom-app-bar.tsx` / `PHASE_ONE_PROVIDER_TABS`, `navigation.ts` module meta, `profile-settings/index.tsx` link list, `header-user.tsx` menu, `dashboard.tsx` redirect target.
- `public-profile-page.tsx` section list and CTA, `directory.server.ts` queries and `precomputedStats`, JSON-LD in `src/routes/$service.tsx`.
- `provider-access.server.ts` as the server enforcement point.
- Settings hub placement for Page content (currently unlinked).

## Caveats

- No per-Service module gating exists today, so "Service-agnostic" above means "no code dependency on appointments", not "already hideable".
- Classification of Clients and Testimonials is a judgement call from file contents, not from product decisions; the yoga and software tickets should confirm whether Clients (as a student/lead list) is wanted.
- The `person-and-service-profiles` and `events-module` maps state decisions that constrain this (tab bar fixed at Appointments, Clients, Inbox, Settings; Event = gathering with sessions, registrations, attendance, certificates). The tab bar decision in particular conflicts with a Service that has no appointments.
