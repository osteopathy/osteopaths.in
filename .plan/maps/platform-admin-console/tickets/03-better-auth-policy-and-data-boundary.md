---
type: grilling
blocked_by: [01]
---
# Define Better Auth Policy and Data Boundary

## Question

How does the console use Better Auth as the identity and membership source of truth while applying a server-side policy layer for platform-admin, support/operator, and analyst capabilities and scoping every read and mutation?

## Done when

The authorization flow, policy inputs, protected server seams, and denial behavior are explicit enough to prevent cross-scope access or client-controlled privilege escalation.

## Answer

Better Auth owns authentication, Users, Organizations, Teams, memberships, invitations, and authentication roles. Platform-admin, support/operator, and read-only analyst roles are application policy records keyed by Better Auth User ID; they are not duplicated as Organization roles.

Platform-admin is global. Support/operator and analyst receive explicit Service and/or Organization scopes, with deny-by-default. An Organization scope includes its Teams and associated providers; a Service scope covers that vertical's records and providers. There is no implicit Team scope outside the Organization.

Every console loader, server action, and API mutation must pass through one centralized server-side policy seam after session resolution and before querying or mutating. It checks the session, capability, target scope, and record sensitivity. UI context and client-supplied IDs are never authority.

Return 401 for unauthenticated requests, 403 for authenticated capability denials, and indistinguishable not-found behavior for out-of-scope targets where existence disclosure matters. Audit denied sensitive actions. Re-evaluate policy on every request; role and scope removal revokes access immediately, invalidates relevant sessions/caches where supported, and re-checks queued jobs before execution. No retroactive data changes are performed.
