---
type: grilling
blocked_by: [02]
claimed_by:
---
# Deciding related article behavior

## Question

Should the global `/$articleId` page show related articles, and if so, what
relationship and ordering should determine them without undermining the stable
global article URL or provider ownership model?

## Done when

The spec explicitly includes or excludes related articles and defines the
selection and ordering rule if they are included.

## Answer

Include a related-articles section using the same provider association. Exclude
the current article, include only published articles that are public through that
provider, order them newest first using `publishedAt DESC, id DESC`, and keep the
section bounded to a small fixed number chosen by the implementation spec.
