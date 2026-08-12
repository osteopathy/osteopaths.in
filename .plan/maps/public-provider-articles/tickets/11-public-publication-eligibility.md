---
type: grilling
blocked_by: []
claimed_by:
---
# Defining public publication eligibility

## Question

Which publication fields make an article eligible for public discovery: how
should `publishedAt = null`, a timestamp in the future, a timestamp at the
current instant, and a past timestamp be handled, and which timezone/clock
comparison applies?

## Done when

The spec gives a single eligibility rule for null, present, and future
`publishedAt` values, defines the boundary comparison and timezone, and applies
the same rule to listings, detail routes, related articles, structured data, and
sitemaps.

## Answer

