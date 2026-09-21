---
type: grilling
blocked_by: [02, 03, 06, 08, 09, 10, 11, 12, 13, 17, 18, 19]
---
# Define the Schema Changes and Data Migration

## Question

Once behaviour is settled, what must change in the events schema, and how do existing rows move across safely?

Consider: making the Registration's user link optional and adding a guest access token; a uniqueness rule against duplicate Registrations; a transactional way to maintain the capacity count; guest rows or a guest count; payment and refund linkage to the payment components chosen in the payments ticket; certificate fields; writing the Event–Service link for existing events; how deletion is prevented from cascading away Registrations, and their payment and ledger rows, which must stay immutable; and the indexes the public pages need. Also decide what stays unused in the schema (recurrence, reminders, custom registration fields) and whether it is left alone or removed.

The event lifecycle decision fixes the deletion rule: a lead organizer may delete an Event after a warning, but deletion must be refused when any of its Registrations has a payment record, so the schema needs a guard for that rather than only removing the cascade. It also drops `completed` as a stored status (it is derived from the end time).

## Done when

There is a list of schema changes and a migration plan for existing data that a developer could implement without re-deciding behaviour, with each change tied to the ticket that required it.

## Answer

This is the schema a developer builds from, with each change tied to the ticket that requires it. Table and column names are the intended shape; a developer may adjust spelling but not behaviour.

### Ground rules (chosen)

- **No existing events.** You confirmed there are no events today (and the multi-service database has none, checked read-only). The migration therefore rebuilds the event tables rather than copying rows across. It starts with a **safety guard** that aborts the whole migration if any row exists in `event` or `event_registration` (derived: a guard, so a database that does have events fails loudly instead of losing them silently).
- **One Service link, kept as a junction row.** You chose to keep `event_service` and write exactly one primary row per Event, rather than a `service_id` column.
- **Unused columns are kept.** Columns that no decision uses stay as they are, for later: early-bird price and deadline, reminder settings, the recurrence rule, custom registration fields, the external registration link, and on a Registration the profession and associated services. They are **inert**: no screen, rule or query may read them in this release, and `send_reminders` (default true) must not be shown, since nothing sends. **Exception, derived rather than chosen:** a column that a decision replaces or redefines is changed, not kept, because keeping it would leave two sources of truth (listed under each table).
- **Drizzle enums are TypeScript only.** In SQLite an enum column is plain text, so changing an enum's values needs no data change here; database-level checks are added only where listed.
- **Numbering.** The next migration on this branch follows `0012`. Other branches also add migrations, so renumber when merging, as was done before. As with every shared database, the person who owns it runs the migration.

### `event` (changed)

| Change | Why (ticket) |
|---|---|
| `event_type` values become `camp`, `workshop`, `program`, `talk`, `other` | event types |
| `status` values become `draft`, `published`, `postponed`, `cancelled`; `completed` is removed and derived from `ends_at` | event lifecycle |
| `slug` stays required and unique; it is regenerated while the Event is a draft and frozen once `first_published_at` is set; the suffix is random, not a timestamp | public URL |
| new `first_published_at` (timestamp, null while never published) | public URL (slug fixed), Service linkage (fixed once published) |
| `starts_at`, `ends_at` now carry a time of day; `timezone` holds a validated IANA name; a check that `ends_at > starts_at` | sessions and schedule |
| `requires_approval` is replaced by `approval_mode`: `auto`, `manual` or `returning` (required) | registration lifecycle |
| new `waitlist_promotion`: `automatic` or `organizer`, defaulting from the approval mode | registration lifecycle |
| new `waitlist_cap` (integer): empty means an unlimited waitlist, `0` means no waitlist and registration closes when full | registration lifecycle |
| `max_capacity` stays; empty means unlimited (no counting, no waitlist) | registration lifecycle, event types |
| `current_registrations` is renamed `held_places`: the number of **people** (parties, Companions included) held by pending and approved Registrations, changed only by the conditional update | registration lifecycle, Companions |
| `registration_open` and `registration_deadline` stay (the manual close or reopen and the automatic closing time) | registration lifecycle |
| `allow_guests` and `max_guests_per_registration` are reused as the Companions switch (off by default) and the maximum Companions per Registration | Companions |
| new `walk_in_headcount_scope`: `session` (default) or `event`; new `walk_in_headcount` (integer, used when the scope is `event`) | event types |
| `is_free` and `price` stay: `price` is the price per person, and for a hybrid Event the in-person price | paid rules |
| new `online_price` (used for the online mode of a hybrid Event; empty means the same as `price`) | sessions and schedule, paid rules |
| new `registration_fee` and `online_registration_fee` (fixed per person, empty means none, never above the price it applies to) | paid rules |
| new `no_show_refund`: `nothing` (default) or `all_but_fee` | paid rules |
| new `payment_mode`: `direct` (default) or `online` (switched on later) | paid events sequencing |
| new `payment_instructions` (text, typed by an organizer); new `payment_hold_hours` (integer, default 48) | paid events sequencing, paid rules |
| new `cancel_cutoff_hours` (integer; default 24, derived because the answer left the default open) | guest self-service |
| new `contact_kind` (`whatsapp`, `phone`, `email`) and `contact_value`; empty falls back to the lead's profile contact | notifications |
| `is_public` stays and now means **listed**: false is an Unlisted event | Service linkage |
| `issues_certificate` stays as the Certificates switch, off by default | certificates |
| venue and `virtual_meeting_link` columns stay; the publish-time checks (in-person needs an address, virtual needs a link, hybrid needs both) are application checks | sessions and schedule |
| new index on (`status`, `is_public`, `starts_at`) for the public list and profile cards | public URL |

The other columns (`full_description`, `image_url`, `tags`, `target_audience`, `prerequisites`, `learning_outcomes`, `website_url`, `cancellation_reason`, `has_multiple_sessions`) are unchanged.

### `event_service` (kept, constrained)

Written once when an Event is created, with `is_primary_service` true and the lead's profile's Service, and never changed after `first_published_at` is set (Service linkage). A **partial unique index** on `event_id` where `is_primary_service` is true guarantees one primary Service; the application never writes another row. The existing unique index on (`event_id`, `service_id`) stays. The current app never writes this table, so the provider create flow must start doing so.

### `event_session` (changed)

- new `walk_in_headcount` (integer, used when the headcount scope is per session) (event types).
- a check that `ends_at > starts_at`. That every session sits inside the Event's window is a cross-table rule, so it is checked in the application in the same transaction as any change to the window or a session (sessions and schedule). No listed sessions means one implicit session equal to the window, which is not stored; attendance for it uses a null session (below).
- everything else stays (optional flag, cancelled flag and reason, overrides, materials).

### `event_organizer` (changed)

- new `invitation_status`: `pending`, `accepted`, `declined`; the lead is `accepted` from creation; only accepted rows count as organizers (co-organizers and speakers).
- new `display_title` (free text); `event_bio`, `display_order` and `is_publicly_listed` stay (co-organizers and speakers).
- a unique index on (`event_id`, `service_provider_id`), and a **partial unique index** on `event_id` where `role` is `lead-organizer`, so an Event has exactly one lead (co-organizers and speakers, lifecycle).
- role rights are application rules, not columns: lead and co-organizer manage; coordinator checks in only; the rest are listed.

### `event_outside_speaker` (new)

`id`, `event_id` (cascade), `name`, `title`, `bio`, `agreed_to_be_named` with who ticked it and when, `display_order`, timestamps. Listed only, no access (co-organizers and speakers).

### `event_registration` (changed heavily)

| Change | Why (ticket) |
|---|---|
| `user_id` becomes nullable, and its foreign key becomes **set null** on user deletion, so deleting a User never deletes a paid Registration | guests, event lifecycle |
| `event_id` foreign key becomes **restrict** instead of cascade | event lifecycle (deletion) |
| `registrant_email` and `registrant_phone` become nullable (a named walk-in needs only a name); new `registrant_email_normalized` (trimmed, lower case) and `registrant_phone_normalized` | event types, check-in link, registration lifecycle |
| **partial unique index** on (`event_id`, `registrant_email_normalized`) where `status` is `pending`, `approved` or `waitlisted` and the email is present: one active Registration per email | registration lifecycle |
| indexes on (`event_id`, `registrant_email_normalized`) and (`event_id`, `registrant_phone_normalized`) for the rejection block, and on (`registrant_email_normalized`, `registrant_phone_normalized`) for the returning-registrant lookup | registration lifecycle |
| `number_of_guests` and `guest_details` are removed, replaced by new `party_size` (integer, default 1, the Registrant plus Companions, what the held-places counter uses) and the `event_companion` table | Companions |
| new `attendance_mode`: `in_person` or `online`; set from the Event's format when it is not hybrid, chosen by the Registrant when it is | sessions and schedule |
| new price snapshot: `price_per_person`, `fee_per_person`, `total_amount` | paid rules |
| `payment_status` becomes `due`, `signalled`, `received`, `refund_owed`, `refunded` or `failed` (online only, later); it is null on a free Event | paid rules, paid events sequencing |
| new `payment_due_at`, `payment_hold_expires_at`, `payment_signalled_at`; `payment_completed_at` is reused as "received at"; new `payment_hold_restarts` (integer, default 0, at most one restart); `amount_paid` and `payment_transaction_id` stay (an organizer-typed reference) | paid rules |
| new `refund_owed_amount`, `refund_marked_at`, `refund_marked_by` | paid rules |
| new `cancelled_by`: `registrant`, `organizer`, `event`, `hold_expired`; new `cancelled_at`; new `cancelled_as_no_show` (boolean) | paid rules (the refund matrix), lifecycle |
| new `source`: `self` (default), `organizer` or `walk_in`; new `added_by_user_id`, `added_via_check_in_link_id`, `over_capacity` (boolean) | attendee management, event types, check-in link |
| `attended`, `checked_in_at`, `checked_out_at`, `completed` and `completed_at` are removed (attendance and completion are derived); new `completion_override`: null, `completed` or `not_completed`, with who and when | attendee management |
| `certificate_id` and `certificate_issued_at` are removed, replaced by `event_certificate` | certificates |
| `organizer_notes`, `cancellation_reason`, `rejection_reason` stay (reasons are shown to the Registrant); `special_requirements`, `custom_field_responses`, `profession` and `associated_services` stay, inert | attendee management |
| **BEFORE DELETE trigger**: refuse to delete a Registration whose `payment_status` is not null | event lifecycle (deletion guard) |
| indexes: (`event_id`, `status`) and (`event_id`, `registered_at`) for waitlist order; the existing `event_id`, `user_id` and provider indexes stay | registration lifecycle |

### New tables

- **`event_companion`** (Companions): `id`, `registration_id` (cascade), `name`, optional `email` and `phone`, `sort_order`, `removed_at`, `removed_by` (removal is kept, not deleted, so a paid Registration keeps its record with a note), timestamps.
- **`event_attendance`** (attendee management, event types, check-in link): `id`, `registration_id`, `companion_id` (null means the Registrant), `session_id` (null means the implicit session), `present_at`, and who marked it: exactly one of `marked_by_user_id` or `marked_via_check_in_link_id` (a check constraint), plus an optional `volunteer_name`. Uniqueness is two **partial unique indexes**, one for rows with a session and one for rows without, so a person is marked once per session. An undo deletes the row and writes an action-log entry. "Attended" is present at any session; "completed" is present at every required, uncancelled session unless overridden; a returning-registrant lookup joins earlier present marks to their Registrations.
- **`event_action_log`** (attendee management, check-in link): `id`, `event_id` (cascade), `registration_id` (nullable), the actor (`actor_user_id` or `actor_check_in_link_id`, plus `actor_volunteer_name`), `action`, a `detail` JSON (reason, from and to values), `created_at`. Every organizer action, every check-in link action and every undo writes one; shown to organizers only.
- **`event_registration_link`** (guest self-service): `id`, `registration_id` (cascade), `token_hash` (unique), `created_at`, `expires_at` (a year after the Event ends), `revoked_at`, `replaced_by_id`. At most one active link per Registration; re-issuing revokes the old one.
- **`event_check_in_link`** (check-in link): `id`, `event_id` (cascade), `name`, `token_hash` (unique), `created_by`, `opens_before_hours` and `ends_after_hours` (both default 24, so the window follows the sessions if they move), `revoked_at`, `last_used_at`, `use_count`. The limit of five active links is checked in the application in one transaction.
- **`event_certificate`** (certificates): `id`, a separate unguessable `public_id` (unique), `event_id` and `registration_id` (both **set null** on deletion so a Certificate outlives its Event page), `companion_id` (nullable), the recipient's name, an Event snapshot (title, dates, format, place, as JSON), `credit_line`, `status` (`valid` or `withdrawn`), `issuer_provider_id` (the lead, issuer of record), `signatories` (JSON: each an organizer or a guest of honour with name, title and, for a guest, who ticked the agreement and when), issued, edited and withdrawn times with who, and `withdrawal_reason`. Two partial unique indexes keep one **valid** Certificate per person per Event; a withdrawn one can be reissued as a new row.
- **`event_certificate_edit`** (certificates): `id`, `certificate_id` (cascade), `edited_by`, `edited_at`, a `changes` JSON.
- **`event_activity`** and **`event_activity_read`** (notifications): an activity row is `id`, `event_id` (cascade), `registration_id` (nullable), `type` (`approval_needed`, `cancelled`, `full`, `waitlist_full`, `payment_signalled`, `payment_failed`, `hold_expired`), `created_at`, `clear_after`; the read table is (`activity_id`, `user_id`, `read_at`) so each organizer has their own unread badge.
- **`rate_limit_hit`** (guest self-service, check-in link): `key` (for example the network address plus the Event, or the email plus the Event, or a check-in link), `window_starts_at`, `count`, unique on (`key`, `window_starts_at`). Nothing like it exists in the codebase; registration, private-page lookups and check-in link requests all use it. Old windows are pruned lazily.

### Capacity, counting and deletion

- **Held places.** Registering, approving a waitlisted party, and cancelling, rejecting or a hold expiring each change `held_places` by `party_size` with one conditional update (`held_places + n <= max_capacity`, skipped when capacity is empty). An organizer-added walk-in may exceed the limit and sets `over_capacity`.
- **Deleting an Event.** Registrations no longer cascade from the Event, and the trigger above protects any Registration with a payment record. The application, after the warning, deletes the Event's unpaid Registrations and then the Event, in one transaction; if a paid Registration exists the trigger stops it and the app tells the organizer to cancel instead. Derived addition, adjustable: **deletion is also refused while any valid Certificate exists**, since a Certificate's whole purpose is to stay verifiable; this narrows the lifecycle rule and is noted there.
- **Ledger.** Payment and refund state for direct payment lives on the Registration, so nothing in the appointment payment tables is touched. Online collection, when switched on later, will need its own linkage to the payment components; that belongs to the payment foundation map.

### Migration plan

1. A guard statement at the top: create a temporary table with a check that its single value is `0`, insert the row count of `event` and of `event_registration`, then drop it. Any existing row aborts the migration.
2. Drop and recreate `event`, `event_session`, `event_organizer`, `event_service` and `event_registration` in the new shape (the Drizzle generator's rebuild does this; on empty tables no data is copied).
3. Create the new tables, the partial unique indexes, the check constraints and the delete trigger. Drizzle does not generate triggers or some partial indexes, so these go in a hand-written statement in the same migration file.
4. Application changes that must ship with it: the provider event create and edit forms (fix the prefill bug, real times, the new fields, write the primary Service row), the delete action (warning, guard), the profile card query (published, listed, not ended), and removal of every read of a dropped column.
5. Nothing to backfill and no data to translate. Verify with the migration's existing test pattern (a fresh database migrates cleanly, the guard aborts a database with an event, the trigger refuses a paid Registration, the partial indexes reject a second active Registration for one email).

### Consequences for the specification

- The `events-impl` map's first slice is this schema plus the provider-side fixes, because every later slice reads it.
- Event lifecycle: deletion is additionally refused while a valid Certificate exists (derived here).

**Updated by the edits-after-registrations ticket.** Add an `event_change_note` table: `id`, `event_id` (cascade), `created_by`, `created_at`, `field`, `old_value`, `new_value`, `reason`, and `public` (false for a join link's values, so the public page shows only "The join link was changed"). It is kept apart from `event_action_log` because guests read it; the action log stays organizer-only. Approved to waitlisted is added to the registration transitions; nothing else in the schema changes.

**Updated by the admin oversight ticket.** Add to `event`: `admin_unlisted_at`, `admin_unlisted_by` and `admin_unlist_reason`. Add `platform` to the cancelled-by values on the Registration (and record an admin cancel on the Event). Add an `event_admin_audit_log` table (admin, Event, action, reason, status before and after, time; not foreign-keyed, so the trail survives deletions) and an `event_report` table (Event, reason, details, optional contact, status `open`, `dismissed` or `actioned`, resolved by and time, resolution note). Add a snapshot of the issuer's name to `event_certificate` and make its issuer link set-null. Add the activity types "unlisted by the platform" and "cancelled by the platform".

**Updated by the registrant data handling ticket.** Add to `event_registration`: `anonymised_at`, and `blocked_email_hash` and `blocked_phone_hash` (salted, one-way, set only on a rejected Registration). Add a retention-months setting (default 24). Add an `export` action to `event_action_log`. On `event_certificate` make the recipient name clearable and add `recipient_removed_at`.
