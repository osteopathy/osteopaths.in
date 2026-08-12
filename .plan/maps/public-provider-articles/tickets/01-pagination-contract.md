---
type: grilling
blocked_by: []
claimed_by:
---
# Choosing the public article pagination contract

## Question

How should `/$username/articles` load and represent an unbounded date-ordered list of
published articles: page size, cursor or offset semantics, navigation controls, and
URL/query-state behavior?

## Done when

The spec names one loading contract that is consistent with the repository's existing
route and data-loading conventions and defines the behavior at empty, first-page,
middle-page, and end-of-list states.

## Answer

Use cursor-based pagination with 20 articles per page, ordered by
`publishedAt DESC, id DESC`. Store the cursor in the URL query so refreshes and
shared links preserve the position. Render a “Load more” control and stop when
the server returns no next cursor. Empty, first-page, intermediate, and
end-of-list states use the shared route loading/error conventions and the
specific public empty state defined by the map.
