# Decide Persistence and WhatsApp Failure Semantics

Status: open
Type: grilling
Blocked by: 03, 05

## Question

When appointment persistence and the optional WhatsApp handoff do not both succeed, what outcome must the client and service provider see? The current direction is persist first, never lose a valid appointment because WhatsApp fails, and report the handoff failure separately.
