---
type: task
blocked_by: [01]
---
# Wire Better Auth password reset hooks
## Question

How should Better Auth request and complete password resets through the Cloudflare email helper while preserving default token/password validation, neutral request behavior, and session revocation?
## Done when

Better Auth sends reset emails through the binding, accepts reset tokens, revokes existing sessions after success, and surfaces invalid or expired tokens explicitly.
## Answer

