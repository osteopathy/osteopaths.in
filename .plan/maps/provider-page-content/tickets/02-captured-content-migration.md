---
type: grilling
blocked_by: [01]
claimed_by:
---
# Define Captured Content Migration and Defaults

## Question

How should existing provider-captured content populate the new provider page content document, including the current bio and the five hard-coded public FAQ entries, and how should the legacy statistics row use existing `service_provider_stat` values for years experience, patients treated, and testimonials?

## Done when

The specification names the source-to-section mapping, one-time migration timing, editable snapshot behavior, handling of already-customized pages, empty/default states, and the boundary between reusable `service_provider_stat` records and page-content revisions.

## Answer

Seed About from the existing provider bio and migrate the five current hard-coded FAQs as editable snapshots. Keep provider statistics out of page revisions: `service_provider_stat` remains the canonical provider-owned source, rendered live for the legacy-style Years experience, Patients treated, and Testimonials row. Existing page content should not be overwritten after a provider has customized it; missing narrative content follows the map's hidden-empty-section behavior.
