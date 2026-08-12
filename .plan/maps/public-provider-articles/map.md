# Public Provider Articles

## Destination

An implementation-ready product and UX spec for public provider article discovery at
`/$username/articles` and global article detail at `/$articleId`, including ownership,
visibility, states, metadata, and navigation behavior.

## Notes

Domain: public provider presence and global article content.

Consult the `grilling`, `domain-modeling`, and frontend-development skills. Use the
existing public profile and article route conventions. Confirmed constraints:

- Only published articles from active, public service providers are public.
- A multi-provider article appears under every associated public provider.
- The canonical detail URL uses the stable article ID.
- Invalid/private content uses uniform not-found behavior.
- Public listings are newest published first; `isFeatured` does not affect ordering.
- The detail page shows the primary author/provider and links to the provider profile
  and article list.
- The public profile links to its article list.
- Shared route boundaries are used, with a specific empty state for a valid provider
  with no published articles.

## Decisions so far

- [Choosing the public article pagination contract](tickets/01-pagination-contract.md) — Use 20-item cursor pagination with the cursor in the URL and a Load more control.
- [Defining public article detail presentation](tickets/02-detail-presentation.md) — Use an editorial, read-only detail page with an optional cover image, title, excerpt, publication metadata, read-only body, provider and contributor links, and Back to profile; defer comments, likes, and view counts; render Tiptap JSON read-only and support legacy Markdown/HTML only where required by existing data.
- [Defining public article SEO metadata](tickets/03-seo-metadata.md) — Use derived metadata, state-aware robots directives, structured data, and sitemap inclusion only for valid public URLs.
- [Deciding related article behavior](tickets/04-related-articles.md) — Show a bounded newest-first set of other published articles associated with the same provider.

## Not yet specified

- Nothing currently; the remaining implementation details are captured by the
  open tickets below.

## Out of scope

- Provider article authoring and editing workflows.
- Changes to article comments, likes, or other engagement systems unless a later
  decision ticket explicitly brings them into the public detail spec.
