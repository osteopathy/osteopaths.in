---
type: grilling
blocked_by: []
claimed_by:
---
# Defining public article detail presentation

## Question

What must the global `/$articleId` page render and how should it behave around
content formats, cover images, publication metadata, additional contributors,
missing optional fields, and any public engagement or related-content controls?

## Done when

The spec defines the page's content hierarchy, supported content rendering behavior,
provider navigation, and explicit inclusion or exclusion of engagement and related
content.

## Answer

The global `/$articleId` page is an editorial, read-only presentation. Render the
cover image when available, followed by the title, excerpt, published date and
estimated read time, then the read-only article body. Include the primary provider
link, contributor links, and a `Back to profile` navigation action.

Defer comments, likes, and view counts. Render Tiptap JSON read-only; support legacy
Markdown or HTML only where existing article data requires it.
