---
type: grilling
blocked_by: [01]
---
# Define Event–Service Linkage and Visibility

## Question

The schema allows an Event to be linked to several Services, but the provider app never writes that link, so an Event belongs to no Service today.

Does an Event belong to its lead organizer's Service, with other Services as an optional audience? Who may add another Service? What does the Service's lifecycle do to its Events (a deactivated Service unlists its providers)? How do `isPublic` and the organizer's public-listing switch combine with status to decide where an Event appears: the organizer's profile, its own page, and later any Service listing? Are private, invite-only Events supported? What migrates for events that already exist?

## Done when

There is a rule for an Event's Service(s), a visibility matrix (status, public flag, Service status, organizer listing), and a decision on private Events and on existing data.

## Answer

An Event belongs to exactly one Service, chosen through its lead organizer, and a Service's status never affects its Events.

**Which Service.** The organizer picks which of their provider profiles leads the Event, among the Services where they have a profile; that profile becomes the lead organizer and its Service becomes the Event's Service. The choice defaults to the Service the organizer is working in. It can be changed only while the Event is a draft; once published the Service is fixed, so a page and its listings never move under registrants. The Event's Service is always the lead organizer's profile's Service, so the two cannot differ.

**One Service per Event for now.** There is no cross-service audience in this release: no screen, rule or tagging for extra Services. The link table already allows several, so nothing needs redoing later. Writing the primary link is new work, since the app never writes it today.

**A Service's status does not affect its Events.** Deactivating, retiring or drafting a Service changes nothing about its Events: they stay public, open for registration, and creatable. This was confirmed after testing the consequence: when an admin deactivates a Service, its providers are unlisted from public view, but a workshop by one of them with registered guests stays public and open, and the Event page still shows its organizers even where their profile is now hidden. It also means an admin has no lever over an Event through the Service. Platform admin oversight of events remains in the fog and matters more because of this.

**Private events are unlisted.** The organizer can turn off public listing for an Event. It is then not shown on the profile or on any listing, is kept out of search indexes and the sitemap, but is reachable by anyone with its link, who can open the page and register. There is no invite code and no access control. The provider form's "Show on public profile" checkbox becomes "list publicly".

**Where an Event appears.**

| Place | Shown when |
|---|---|
| The Event's own page | Any status except draft, whether listed or unlisted. The page carries the status banner for cancelled, postponed and ended. |
| The lead organizer's profile event list | Published or postponed, upcoming, publicly listed, and that organizer's own listing switch is on. Postponed ones are flagged. Cancelled, ended and unlisted Events are not shown. |
| Search indexes and the sitemap | Publicly listed, non-draft Events only. |
| Other organizers' profiles, and any Service or hub listing | Not decided here: the co-organizers ticket decides other organizers' profiles, and Service listings stay in the fog. |

**Existing data.** The multi-service database has no events, no registrations and no Service links, checked read-only, so there is nothing to migrate. That covers this database only; another database may differ.

**Consequences for other tickets.**
- Co-organizers and speakers: succession of the lead organizer must keep the Service consistent. Because the Service is fixed once published and follows the lead's profile, a lead from another Service cannot simply take over. Also, the Event page shows organizers whose profile may be hidden; whether it links to them is that ticket's call, together with which profiles list the Event.
- Schema changes: write the primary Service link when an Event is created and never change it after publish; keep the per-organizer listing switch; add nothing for extra Services.
- Public event URL and reserved names: unlisted Events must be kept out of the sitemap and carry noindex.
- Registration lifecycle: the registration window depends only on the Event's own state, never the Service's.

**Refined by the public URL ticket.** Indexing is narrower than the table above says: only publicly listed Events that are published or postponed are indexed and in the sitemap. Cancelled, ended, unlisted and draft Events are not. A global `/events` list now exists, so "any Service or hub listing" is partly decided; a per-Service listing and a hub view remain undecided.

**Refined by the admin oversight ticket.** A Service's status still never affects its Events, but two other things now can: an admin's unlist (its own flag, reversible only by an admin) and the lead's provider profile not being active (unlisted and paused until it is active again).
