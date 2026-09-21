---
type: grilling
blocked_by: []
---
# Define the Event Lifecycle

## Question

An Event can be `draft`, `published`, `cancelled`, `completed` or `postponed`. Today a provider can set draft, published or cancelled by hand, and can delete an Event outright, which silently deletes its registrations.

What are the legal transitions between statuses, and who may make each one? What happens to existing Registrations when an Event is cancelled or postponed, and does an Event complete automatically once its end time passes? Should an Event with Registrations be deletable at all, or only cancellable? What does the public see in each status, and is a reason required for cancelling or postponing (the schema has one)?

## Done when

There is a status table (from, to, who, effect on Registrations, public visibility) and a rule for deletion that cannot lose Registrations by accident.
