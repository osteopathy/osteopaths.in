---
type: grilling
blocked_by: [04]
claimed_by:
---
# Setting the explicit related-article count

## Question

What exact maximum number of related articles should the global `/$articleId`
page request and render, and what happens when fewer qualifying articles exist?

## Done when

The implementation spec names one fixed count, applies it to the query and UI,
and states that the section renders only the available qualifying articles
without placeholders.

## Answer

