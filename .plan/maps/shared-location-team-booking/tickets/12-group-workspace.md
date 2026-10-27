---
type: grilling
blocked_by: [06, 07]
undermined_by: []
assets: []
---

# Define the Group workspace: switcher, navigation, screens and routing

## Question

A Shared location gets a **Group workspace** in the provider app: reached from the workspace switcher (the top-right dropdown built for switching Services), it works like a **Personal workspace** but combined. Settled: the switcher lists a provider's Personal workspaces first, then their Group workspaces; the Group workspace shows the members with each member's role, the group's Appointments (assigned and unassigned), and events and articles members have shared; privacy is per member and private by default. Decide the product design around that:

- **The switcher.** Today it lists a provider's Services, their pending applications, and Services they can join. How do Group workspaces slot in (a "Working groups" section after the personal ones, plus "join a group" and pending invitations or applications)? What is shown for the current workspace, what is remembered as the last one used, and how does a provider who is in many groups find one quickly?
- **Routing.** The public page lives at `/location/{slug}`, and the app already has a precedent: `/$service` is the public directory at its bare root and the authenticated workspace beneath it (`src/routes/$service.tsx`, `provider-access.ts`). Should the Group workspace be authenticated routes beneath `/location/{slug}` in the same way? What that means for the access predicates, the session gate, the chrome, and the reserved-word rules.
- **Screens and navigation.** Members list (which fields other members see: name, Service, role, arrangement), the group's Appointments (assigned, unassigned, per member, with privacy applied), events, articles, and the admin-only settings (opening hours, Offering catalog, Assignment mode, invitations and applications, Location account). What the bottom bar shows in a Group workspace, and which Personal-workspace screens are reused filtered to the group versus new.
- **What a member sees of their own group Appointments inside their Personal workspace**, so a provider working in two groups and solo has one coherent calendar and does not have to switch to know their day.
- **Roles.** Only two roles exist at a location (Location admin and member), shown in the members list. Confirm that "individual roles" means those two and each member's Service or specialty, not custom roles.
- Notifications and empty states: what an admin, an assigned member, and a member with nothing assigned see; what a new member sees before the group has anything.

## Done when

The switcher structure, the route shape, every Group workspace screen with who sees what, and how it coexists with the Personal workspace are specified precisely enough to build the navigation and screens without further judgment calls.
