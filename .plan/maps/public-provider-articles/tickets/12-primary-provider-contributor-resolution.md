---
type: grilling
blocked_by: [02]
claimed_by:
---
# Defining primary provider and contributor resolution

## Question

When an article has multiple provider or contributor associations, how are the
primary provider and displayed contributors selected deterministically,
including missing/invalid primary markers, duplicate associations, and stable
tie-breaking?

## Done when

The spec defines association precedence, fallback behavior, contributor
ordering/deduplication, and a stable tie-break that produces the same provider
links and metadata on every request.

## Answer

