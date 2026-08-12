---
type: grilling
blocked_by: [01]
claimed_by:
---
# Defining cursor encoding and invalid-cursor behavior

## Question

How is the listing cursor encoded in the URL, validated and decoded at the
server boundary, and handled when it is malformed, stale, or otherwise
invalid?

## Done when

The contract specifies an opaque URL-safe encoding, validation of its shape and
ordering values, and a deterministic invalid-cursor response that cannot
silently skip or expose articles.

## Answer

