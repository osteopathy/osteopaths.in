---
type: grilling
blocked_by: [10, 11, 12]
claimed_by:
---
# Defining association cleanup and backfill validation

## Question

What existing article-provider and article-contributor association data must be
cleaned or backfilled before public multi-provider listings are trusted, and
how will the result be validated without exposing invalid content?

## Done when

The implementation spec names the cleanup/backfill transformations, handles
orphaned, duplicate, contradictory, and missing-primary associations, is
idempotent, and provides validation queries plus acceptance criteria covering
multi-provider listings, public visibility, publication eligibility,
deterministic primary/contributor output, and no private/unlisted leakage.

## Answer
