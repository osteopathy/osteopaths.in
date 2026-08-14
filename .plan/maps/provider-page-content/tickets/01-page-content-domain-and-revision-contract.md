---
type: grilling
blocked_by: []
claimed_by:
---
# Define the Provider Page Content and Revision Contract

## Question

What provider-owned content document and revision model should back the About, Approach, and FAQ sections, including save-as-live behavior, immutable history, preview, and revert semantics?

## Done when

The specification defines the page content shape, section ownership, ordering, validation boundaries, current-version behavior, revision creation, preview, revert, and the relationship to the existing provider bio.

## Answer

Use one provider-owned structured plain-text document containing About, Approach, and ordered FAQs. Each save atomically creates an immutable revision and makes it live. Providers can preview any saved revision, and reverting creates a new revision copied from the selected historical revision so the full history remains intact. The existing provider bio is migration input/fallback only.
