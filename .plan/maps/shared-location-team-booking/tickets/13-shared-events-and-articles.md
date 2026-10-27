---
type: grilling
blocked_by: [01, 08]
undermined_by: []
assets: []
---

# Define sharing events and articles with a group

## Question

Settled: a member **shares their own** event or article with a Shared location, with attribution, and can unshare it; ownership does not change, and group-owned content is not part of this. Both are already per-provider with many-to-many links (`article_provider` carries a role such as Author or Co-Author; `event_organizer` links several providers to an event and has a publicly-listed flag). Decide the mechanics:

- Data: is sharing a third link between an article or event and the Shared location, and how does it relate to co-authors and co-organizers already on the item (a shared item can have authors who are not members)?
- Who may share: only an author or organizer who is a member, or any of them; whether a Location admin can hide a shared item from the group's workspace and public page without deleting it, and who then sees it.
- Visibility: what the Group workspace lists, and what the public page shows (published items only, with attribution). What "shared" means for an unpublished draft.
- Edit rights: does sharing ever grant other members the ability to edit? (Expected: no.)
- Lifecycle: what happens to a member's shared items when they leave or are removed, when the item is unpublished or deleted, and when the location is archived.
- Effects on SEO and canonical URLs, and on how the member's own public profile lists the same items.
- Audit: what is recorded for sharing, unsharing and admin hiding.

## Done when

The sharing data model, permissions, visibility rules and lifecycle are specified precisely enough to implement, including departures and unpublishing, without further judgment calls.
