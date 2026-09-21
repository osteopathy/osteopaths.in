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
