---
type: grilling
blocked_by: [03]
---
# Define Scope Composition and Overlap

## Question

How are multiple Service and Organization scope grants composed, how do overlapping scopes behave, and how are cross-scope records handled?

## Done when

The effective-scope algorithm and precedence rules are explicit enough to authorize every query and mutation deterministically.

## Answer

Effective visibility is the union of all permitted Service and Organization scopes. Client-selected filters may intersect and narrow that server-derived scope but can never expand it. Platform-admin is global; otherwise a capability is granted when any assigned role permits it, with deny-by-default.

Overlapping grants are deduplicated. Revoking one grant does not remove access supplied by another. Records are authorized by their canonical owning Service/Organization; related out-of-scope entities are omitted or redacted, and cross-scope mutations require separate authorization. Client and Appointment history remains non-editable.
