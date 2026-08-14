---
type: prototype
blocked_by: [01]
claimed_by:
---
# Shape the Dedicated Page Content Editor

## Question

What provider-facing Page content editor should allow editing About, Approach, and ordered FAQs, while exposing save-as-live history, preview, and revert?

## Done when

The page specification defines the editor entry point, field labels and limits, FAQ add/remove/reorder behavior, validation and save states, revision-history interaction, and public-page preview path.

## Answer

Provide a dedicated Page content module with About and Approach textareas plus an ordered FAQ fieldlist. Enforce the agreed character and item limits, support FAQ add/remove/reorder, and publish immediately with one Save action. Show provider statistics in a read-only public-stats preview sourced live from `service_provider_stat`; they are not editable page fields. Include revision history with preview and revert.
