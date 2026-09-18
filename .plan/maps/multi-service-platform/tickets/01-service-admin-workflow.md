---
type: grilling
blocked_by: []
undermined_by: []
assets: []
---

# Define the Service Admin Workflow

## Question

What is the full create/configure/activate/retire workflow for a Service (platform vertical) in the admin console, and what does a platform admin need to fill in to stand up a new vertical like "photography" alongside osteopathy?

Ground this in the existing schema and the `platform-admin-console` map's binding constraints (archive/disable not delete, audit every mutation, versioned/idempotent writes with structured conflicts, Service configuration is platform-admin scope with support/operator limited to non-destructive manage):

- `serviceTable` already has `name`, `slug`, `description`, and an `organizationId` pointing at a hidden, never-user-facing organization used purely to scope admin/verification permissions per vertical.
- `serviceSpecializationTable` is already defined per Service (`key`, `label`, `description`, `sortOrder`) — providers within a Service claim zero or more.
- `serviceStatDefinitionTable` exists for per-vertical headline stats (e.g. "Patients Treated" vs "Paintings Sold").
- Today, creating the "osteopathy" row and its hidden organization, specializations, and stat definitions happens by hand / in code (`OSTEOPATHY_SLUG`, `assignUserToOsteopathyTeam` in `src/features/osteopathy/onboarding.server.ts` and `src/lib/provider-access.ts`), not through any admin UI.

Decide: what fields does the admin-facing "create a Service" form collect (name, slug, description, and what else — does it also author the initial Specializations and Stat definitions inline, or are those separate follow-up steps?); what validation applies (slug format/uniqueness, name collisions); does creating a Service auto-provision its hidden organization, or is that a separate step; what "activate" and "retire" mean operationally for a Service (does retiring a Service block new provider onboarding into it while preserving existing providers/appointments, per the console's existing disable/retire semantics for other entities); and what audit trail a Service create/edit/retire action produces.

## Done when

Every field and step in the Service admin workflow (create, edit, activate, retire) is explicit enough to build the admin UI and its server functions without further judgment calls, and it's clear how Specializations and Stat definitions are authored relative to the Service itself.

## Answer

**Creation.** The "create a Service" form collects only `name`, `slug` (auto-suggested from name, editable inline), and `description`. Specializations and Stat definitions are **not** authored inline — they're added afterward from the Service's own detail area in the console, once it exists. Creating a Service **auto-provisions** its hidden organization and default team in the same atomic action (no separate provisioning step), so the Service is structurally ready for onboarding the moment it's activated.

**Lifecycle states.** `serviceTable` needs a new `status` column (it has none today): `draft | active | retired | deactivated`.

- **`draft`** — the state a Service is created into. Invisible everywhere (no onboarding, no directory listing). Lets the admin add Specializations/Stat definitions and review before going live.
- **`active`** — set by an explicit "activate" action. Open for provider onboarding and visible in client-facing discovery.
- **`retired`** — set by an explicit "retire" action. Blocks **new** onboarding applications only. Every already-approved provider in the Service keeps their public profile, appointments, and Service community room exactly as before — retiring is purely a "stop letting new providers in" switch, consistent with the console's existing disable-blocks-new-preserves-existing pattern.
- **`deactivated`** — a separate, harsher action ("deactivate", not "delete" — still governed by the archive/disable rule, no data is destroyed). Cascades: every provider profile under the Service is unlisted from public/directory view and the Service disappears from discovery entirely, on top of everything `retired` already blocks. Existing appointment and application history is preserved untouched; this only affects visibility and new activity, same as any other disable action in this console.
- A Service with **zero** providers and zero onboarding applications may instead be **hard-deleted** outright (no state transition, the row and its empty org/Specializations/Stat-definitions are removed) — this is exactly the "never-referenced setup record" exception platform-admin-console's archive-not-delete rule already carves out. The instant a Service has any provider or application, hard delete is no longer offered; only `retired`/`deactivated` remain.

Both `retire` and `deactivate` are reversible (an admin can re-activate a `retired` or `deactivated` Service back to `active`); only the zero-usage hard delete is permanent. Every create/edit/activate/retire/deactivate/delete action is audited per the platform-admin-console audit contract already in place (actor, target, reason where the action is high-impact, before/after state).

**Slug.** Immutable after creation — auto-suggested from the name but locked once saved, so a slug rename can never break a URL already built from it. The Name field stays editable any time; the slug doesn't follow it. This removes the redirect/link-preservation risk entirely rather than accepting it.

**Application form.** One universal application form/field set is reused across every Service — no per-Service configurable fields. Vertical-flavored field names already in `userApplicationTable` (e.g. `patientsTreated`) get generalized as part of ticket 02, not re-specified per Service here.

**Addendum from ticket 02.** The Service detail area (where Specializations/Stat definitions are added, per "Creation" above) also holds one more field this ticket didn't anticipate: `applicationReviewMode: "manual" | "auto_approve"`, defaulting to `manual`, governing whether onboarding applications to this Service require platform-admin review. See ticket 02's Answer for the full rationale; it's a distinct switch from `serviceProviderTable.approvalMode` (booking approval, not onboarding).

**Carries forward into ticket 03:** public provider profiles stay addressed at the URL root by username (`/$username`), not nested under a Service segment (`/$service/$username`) — already true today, and unaffected by anything decided here now that the slug is immutable. Ticket 03 should treat this as settled, not reopen it.
