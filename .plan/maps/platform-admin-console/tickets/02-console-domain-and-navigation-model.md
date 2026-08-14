---
type: grilling
blocked_by: [01]
---
# Define Console Domain and Navigation Model

## Question

How should the console organize and label the distinct User, Organization, Team, Service, provider, and Offering concepts, including overview, list, detail, and cross-linked navigation?

## Done when

The information architecture and canonical labels are explicit enough to design routes and navigation without flattening distinct domain concepts.

## Answer

Use these top-level areas:

- **Overview**
- **Users**
- **Organizations**
- **Services**
- **Service providers**
- **Audit log**

Teams belong under Organizations, and Offerings belong under Service providers. Preserve cross-links between Users and memberships, Services and providers, and providers and Offerings. Use the canonical domain labels from `CONTEXT.md`; avoid “account,” “provider account,” and “practitioner user.”

The active Better Auth Organization/Team context may provide a default UI filter, but it is never authorization. The console must retain the server-side policy scope as the authority and make the effective scope clear before reads or mutations.
