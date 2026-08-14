# Provider Page Content

## Destination

Produce a handoff-ready page specification for the provider `$username` public profile: structured, provider-customizable About, Approach, and FAQ content plus reusable provider statistics, prefilled from existing captured details, rendered consistently, and recoverable through saved history.

## Notes

- Domain: service provider public presence.
- Consult `CONTEXT.md` for `public profile`, `service provider`, and the provider-owned page content terms.
- The first release uses structured plain text, provider-only editing, save-as-live revisions, and a dedicated Page content editor.
- Existing profile records remain canonical for non-narrative sections; provider statistics are included as a reusable public-profile section, while other profile sections remain out of scope.
- Include accessible FAQ rendering and FAQ structured data.
- This map records decisions only. Implementation, migrations, automated tests, and deployment are downstream.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Define the Provider Page Content and Revision Contract](tickets/01-page-content-domain-and-revision-contract.md) — one provider-owned structured document uses immutable live revisions, preview, and history-preserving revert.
- [Define Captured Content Migration and Defaults](tickets/02-captured-content-migration.md) — About comes from the bio, five existing FAQs become editable snapshots, and provider statistics stay live from `service_provider_stat`.
- [Shape the Dedicated Page Content Editor](tickets/03-page-content-editor-contract.md) — a dedicated editor saves About, Approach, and ordered FAQs live, while provider statistics remain read-only and live.
- [Define Public Page Content Rendering and SEO](tickets/04-public-page-content-rendering-and-seo.md) — About and Approach render separately, live provider statistics use the legacy row, and complete visible FAQs use accessible disclosures and structured data.
- [Set Page Content Ownership and Handoff Acceptance](tickets/05-page-content-authorization-and-acceptance.md) — provider-only editing, private history, confirmed limits, and end-to-end acceptance define the handoff boundary.

## Not yet specified

- Exact database columns, revision identifiers, and migration/backfill mechanics.
- The detailed editor layout, preview presentation, and error/loading states.
- The exact public section copy, visual treatment, statistics mapping, and JSON-LD field mapping.
- Operational retention and limits for revision history.

## Out of scope

- Redesigning existing offerings, credentials, social links, locations, articles, events, booking, or profile visibility.
- Replacing the canonical `service_provider_stat` records with page-content copies; the page should consume provider statistics from their existing provider-owned records.
- Rich text or arbitrary HTML authoring.
- Admin moderation, approval workflows, or multi-user collaboration.
- Automatically rewriting provider content or keeping FAQ answers linked to live provider data.
