---
type: grilling
blocked_by: [09]
---
# What belongs to the core provider profile and what to Modules
## Question
Ticket 02 found that `serviceProviderTable` has NOT NULL address, contact and years-of-experience columns and osteopathy enums, and that profile approval must-haves are appointment-shaped. With Modules decided, split the profile: which fields are core to every Service provider (name, username, bio, contact route, photo) and which are owned by a Module or a Service-specific onboarding step (clinic address, practice setting, years). Decide how approval must-haves are derived per Service/Module, how existing NOT NULL columns and osteopathy enums migrate without changing osteopathy behaviour, and how `Public details` and `Testimonials` (flagged unclear in ticket 02) are classified.
## Done when
Core fields, Module-owned fields, per-Service approval must-haves and the migration approach for existing columns are decided.
## Answer
