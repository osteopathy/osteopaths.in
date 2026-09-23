---
type: task
blocked_by: [04, 05]
undermined_by: []
assets: []
---

# Provider settings: self-serve phone add + verify

## Question

An existing provider, already signed in via email/password, needs a place to add and OTP-verify a phone number so phone sign-in (ticket 06) becomes available to them. Add this to the provider settings area (`src/features/provider-app/profile-settings/`), following that area's existing vertical-slice sub-page pattern. Uses ticket 05's shared widget hook; on successful `verifyAccessToken` confirmation server-side, sets `userTable.phone` and `phoneVerified: true` for the signed-in user.

## Done when

A provider can add a phone number from settings, complete MSG91 OTP verification, and see it persisted (`phone` set, `phoneVerified: true`) — after which ticket 06's phone sign-in works for them. Attempting to set a phone number already verified on a different account produces a clear conflict error (the unique index from ticket 04 enforces this at the DB level; the UI surfaces it legibly).

## Answer
