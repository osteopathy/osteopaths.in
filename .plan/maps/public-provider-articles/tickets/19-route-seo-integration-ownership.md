---
type: grilling
blocked_by: [01, 02, 03]
claimed_by:
---
# Assigning public article route and SEO integration ownership

## Question

Which route/data layer owns public article status filtering and not-found
behavior, and which layer owns canonical URLs, robots metadata, structured data,
and sitemap inclusion for `/$username/articles` and `/$articleId`?

## Done when

The implementation handoff names one owner for each integration concern and
connects published/public status decisions to the SEO ticket's canonical,
robots, and sitemap rules without duplicate or conflicting metadata.

## Answer

