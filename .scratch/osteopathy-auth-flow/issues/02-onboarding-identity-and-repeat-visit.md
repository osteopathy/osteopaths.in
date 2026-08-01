# Decide Onboarding Identity and Repeat-Visit Behavior

Type: grilling
Status: resolved
Blocked by:

## Question

During osteopathy onboarding, when is an account created or reused, what identity fields must remain consistent with the authenticated user, and what should happen when a user returns to onboarding after account creation, submission, or an existing application? Decide whether partial progress is resumable and how duplicate submissions are prevented.

## Answer

- Onboarding and sign-in are signed-out entry points. If a user is already signed in and tries to open either flow, redirect them back to `/osteopathy`; they must sign out before starting onboarding or opening sign-in.
- A signed-out onboarding submission creates the account from the onboarding identity fields. A signed-in user cannot use onboarding to create or link another account.
- If the onboarding email already belongs to an account, show a generic account error and require a different email. Do not offer inline sign-in or reveal account details from onboarding.
- Incomplete onboarding is saved as an unsigned local draft and restored when the same browser returns. No server-side draft is required.
- Because approved onboarding immediately enters `/osteopathy` and signed-in users cannot reopen onboarding, repeat submissions are prevented by the signed-in route guard and existing-account email rejection.
