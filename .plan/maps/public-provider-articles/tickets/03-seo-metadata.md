---
type: grilling
blocked_by: [02]
claimed_by:
---
# Defining public article SEO metadata

## Question

What title, description, canonical URL, robots policy, Open Graph/Twitter metadata,
and structured data should `/$username/articles` and `/$articleId` expose for public
articles and valid empty provider lists?

## Done when

The spec provides deterministic metadata rules for public, empty, and not-found
states without exposing private article or provider existence.

## Answer

Use provider- and article-derived titles and descriptions. The canonical URLs are
`https://osteopaths.in/{username}/articles` and
`https://osteopaths.in/{articleId}`. Valid public content is `index,follow`;
valid empty provider article lists are `noindex,follow`; uniform not-found
responses for invalid, private, or unpublished content are `noindex,nofollow`.

Expose Open Graph and Twitter metadata, use `CollectionPage` JSON-LD for article
listings and `Article` JSON-LD for article details, and include only valid public
article URLs in the sitemap.
