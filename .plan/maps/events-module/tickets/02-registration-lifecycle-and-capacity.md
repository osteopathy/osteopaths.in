---
type: grilling
blocked_by: [01]
---
# Define the Registration Lifecycle and Capacity Rules

## Question

A Registration can be `pending`, `approved`, `rejected`, `waitlisted` or `cancelled`. Each Event chooses between automatic approval and manual approval, and a full Event should waitlist.

How does the approval mode map to these statuses? What counts against capacity: pending Registrations, or only approved ones? Is capacity checked and taken in one atomic step so two people cannot take the last place? Does a cancellation promote the next waitlisted Registration automatically or leave that to the organizer? How do `registrationOpen` and the registration deadline interact with status and capacity? How is a duplicate Registration (same email, same Event) handled?

## Done when

There is a state diagram of Registration statuses with the trigger for every transition, a capacity-counting rule, a waitlist-promotion rule, and a duplicate rule.
