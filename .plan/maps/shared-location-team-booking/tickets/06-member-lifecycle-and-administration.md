---
type: grilling
blocked_by: [01]
undermined_by: []
assets: []
---

# Define member lifecycle and Location administration

## Question

How does a provider get into, and out of, a Shared location, and how is a Shared location administered day to day? Settled: membership is by invitation, or by a provider's application that a Location admin approves; roles are Location admin and member, and every member has a per-provider **Working agreement** carrying a nested **Working arrangement** (one-location, individual, multi-location) that is sent with the invitation and that a Location admin can overwrite later. Decide:

- Joining by application: a provider applies to a Shared location and a Location admin approves. The states, what the applicant sees, and how this differs from the existing Service-level onboarding and its `applicationReviewMode` (the platform approving a provider profile is a different thing from a location accepting a member).
- The invite flow: who can invite, and what an invitation carries. It must show the exact Working agreement the provider is being asked to accept. Acceptance and expiry. Shared locations have their own invitation table addressed to a provider profile (not the organization plugin's User- and email-keyed one), so decide how an admin names the profile: by its username, or by an email that resolves to a User who then picks the profile of the right Service. Location admins are Users and members are provider profiles, so the same person may appear as both.
- Accepting an agreement against what the provider already has. Joining as one-location while they run personal Practice locations, or already belong to another Shared location, or hold future Appointments there: is acceptance blocked until they resolve it, or are the personal locations archived automatically, and what happens to existing Appointments? An invitation from a second Shared location must be checked against the first Shared location's agreement (a one-location member cannot accept it; an individual member cannot either; a multi-location member can), and the reverse when the second invite is itself stricter.
- Enforcement while a member is bound: creating a personal Practice location under a one-location agreement, or accepting another Shared location's invitation under an individual one. Blocked outright, or allowed with a warning?
- Changing the agreement: a Location admin can overwrite it, but does the provider have to consent, does a stricter change need a notice period or grandfathering, and what happens when a provider refuses. How are versions kept and audited?
- Ending the agreement: who can end it, and how it differs from removal.
- Admin succession: the last-admin rule, transferring ownership, and what happens to a Shared location with no admin.
- A member leaving or being removed: what happens to their future Appointments at Shared locations, their Schedule windows there, their Offering catalog opt-ins, and money already attributed to them.
- A Shared location being edited, deactivated or deleted while Appointments and windows depend on it, and how the existing appointment impact alerts apply.
- A multi-location provider: how their windows and pooled availability are shown to each Shared location without leaking the other Shared location's data.
- Shared location status (active, suspended, archived) and what it cascades to, following the archive-rather-than-delete constraint from the admin console.

## Done when

Every membership and Shared location state transition, who may trigger it, and its effects on Schedule windows, Appointments and money are specified, including the removal and deactivation cases.
