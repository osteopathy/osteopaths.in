---
type: grilling
blocked_by: [05]
---
# Define the Public Event URL and Reserved Names

## Question

Each Event gets its own shareable public page. The appointment-flow survey found that `/events/<slug>` should not collide structurally with `/$service`, the way `/articles/$articleId` does not, but that names can collide: nothing stops a Service slug or a provider username from being `events`, which would shadow paths, and a bare `/events` would be treated as a username profile.

Is `/events/<slug>` the right public path, or should it live somewhere else? Should a bare `/events` exist, and if so what is on it? Which names become reserved (`events`, and what else that is already a static sibling), how is that enforced for Service slugs and usernames, and what happens if such a Service or username already exists in the data? Event slugs are globally unique today and carry a timestamp suffix: is that the public identifier, and what happens to an Event's URL if its title changes or it is cancelled? Where does the canonical origin come from, given `SITE_ORIGIN` is hard-coded to localhost in five places?

The certificates decision adds a second public path: each Certificate has its own unguessable public page (carrying a person's name, so it should stay out of search indexes). That path needs a home and a reserved word alongside the event page's, and the same canonical-origin answer.

The guest self-service decision adds a third path: each Registration's private page, opened by an unguessable token in the URL, which must stay out of search indexes and must not leak the link onward. Like the event page and the certificate page, it needs a home and a reserved word.

## Done when

There is a decided public URL and slug rule, a reserved-name rule with its enforcement points and a check for existing rows, a rule for what a cancelled or renamed Event's URL does, and a decision on the canonical origin.
