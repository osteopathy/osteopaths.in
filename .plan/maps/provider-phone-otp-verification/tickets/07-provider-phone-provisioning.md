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

Also simpler than assumed, for the same reason as ticket 06: better-auth's `phoneNumber` plugin already ships a "verify and update the signed-in user's phone" branch on the *same* `/phone-number/verify` endpoint, gated by an `updatePhoneNumber: true` flag in the request body (confirmed from `routes.mjs`'s `verifyPhoneNumberBodySchema` and its handler, lines ~284-308) — it checks for a live session, rejects if another user already has that phone (`"Phone number already exists"`), then updates the *session's own* user. No new server function or endpoint was needed; the settings page reuses the exact same `authClient.phoneNumber.verify(...)` call ticket 06 already wired, just with `updatePhoneNumber: true` added.

Built:
- `src/features/provider-app/profile-settings/phone-number-page.tsx` — reads current state from `authClient.useSession()` (`session.user.phoneNumber`/`phoneNumberVerified` — these are returned automatically since the plugin's schema marks both `returned: true`; no custom query needed). If already verified, shows it read-only. If not, drives `useMsg91Widget()` through the same Send OTP → Verify → Save flow as the booking dialog and sign-in page, then calls `authClient.phoneNumber.verify({ phoneNumber, code, updatePhoneNumber: true })`. The `"Phone number already exists"` conflict is translated into "This phone number is already verified on a different account."
- `src/routes/osteopathy/phone-number.tsx` — plain registration-only route, mirroring `public-details.tsx`'s exact shape. Linked from the settings index under "System settings."
- Session state refreshes automatically after a successful save — `phoneNumberClient()`'s registered atom listener (added in ticket 06) already triggers a session refetch on any `/phone-number/verify` call, so no manual invalidation code was needed.

**Regenerating `src/routeTree.gen.ts`**: no CLI script existed for this in `package.json` (only the Vite dev/build pipeline normally does it). Wrote a small one-off script directly invoking `@tanstack/router-generator`'s `Generator` (the same class `@tanstack/router-plugin`'s Vite plugin calls internally, confirmed by reading its source), ran it once, verified the diff was a clean 21-line addition (no unrelated churn), then deleted the script — not something this repo needs kept around.

**Tested**: `npx tsc --noEmit` baseline unchanged at 59 (confirms `session.user.phoneNumber`/`phoneNumberVerified` type correctly through better-auth's client type inference, and the newly-registered route typechecks). Full suite 183/183.

**With this ticket done, the full loop is real end-to-end**: a provider can verify a phone from settings (this ticket) and then sign in with it (ticket 06) — no more "depends on ticket 07" caveat.
