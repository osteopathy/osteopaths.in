---
type: grilling
blocked_by: [01]
undermined_by: []
assets: []
---

# Define the Entity: structure, nesting, authority and attachment

## Question

An **Entity** is an optional owner of Shared locations, and possibly of other Entities, that holds their common name and brand, can edit and monitor them, manages provider roles across them, and handles financial KYC. It is created only when a location needs it, may own a single location, and can be nested (owned by another Entity, or with child Entities). Attachment is by mutual consent, Entity admins are implicitly Location admins of every location beneath them, and the Working agreement stays with the Shared location. Decide the structure around that:

- Shape of the tree: the plugin has no nested organizations, so nesting is a parent link of our own between organization rows. Does an Entity have at most one parent (a tree, not a graph), how deep may nesting go, and how are cycles and re-parenting prevented? Does a Shared location have exactly one owning Entity or none?
- Storage, already decided: an Entity is a better-auth `organization` row, and a Shared location is *not* a plugin team (see the data-model ticket's answer). What remains: how an Entity is told apart from a Service's hidden organization (a marker in `metadata`, or a companion row), where the Entity's own attributes live beyond the plugin's name, slug and logo (brand, KYC status), how the plugin's `owner` / `admin` / `member` roles map onto Entity admin and any finer roles, whether plugin endpoints (create organization, invite, create team) are exposed to users or wrapped, and whether the plugin's team feature is used at all. Note the plugin's team-creation endpoint is already live in this app and gated only by role.
- Attachment and detachment by mutual consent, in each direction: a standalone Shared location joins an Entity (who consents on the location's side when it has several Location admins), an Entity joins a parent, a child leaves, and an Entity is dissolved. Who consents at each step, and what is the state in between?
- Authority: what "edit", "monitor" and "handle provider roles" each mean; whether they inherit down through nested Entities; whether an Entity can lock or constrain a location's own settings (opening hours, Offering catalog, splits) or only override them; and whether a child Entity's admins can be overruled by a parent's.
- Entity roles beyond Entity admin (for example a monitor-only or finance-only role) and how an Entity admin who is also a Location admin, or a member, is treated.
- Creating the first Entity from a standalone Shared location: who becomes its admin and what, if anything, is copied from the location.
- The Entity-level consequences of the last admin leaving, and of an Entity with no remaining locations.

The money rules (which Entity holds the account and KYC in a tree), provider transfers and approvals, visibility across the tree, and the public brand page are decided in their own tickets; this ticket fixes the structure they hang off.

## Done when

The Entity's structure, nesting rules, authority model, roles, and the attach, detach and dissolve transitions are specified precisely enough that the money, provider-operations, visibility and public-presence tickets can be answered without revisiting them.

## Ruled out

Ruled out when the product owner narrowed this effort to Shared locations only. A tier above a Shared location (an owner that groups several locations under one name, moves providers between them, and holds financial KYC once) is deferred to a fresh effort if it is ever wanted. Nothing in the Shared location data model closes it off: the companion row can gain an optional owning reference later.

