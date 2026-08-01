# Define the Osteopathy Journey States and Transitions

Type: grilling
Status: resolved
Blocked by:

## Question

What are the canonical user-visible states and transitions for the complete osteopathy journey, from an unsigned visitor starting onboarding through account creation, sign-out, returning sign-in, entry at `/osteopathy`, and access to `/osteopathy/settings`? Include the behavior for unauthenticated access to protected provider routes and the disposition of the legacy `/app` route.

## Answer

- Osteopathy onboarding creates or uses the account and immediately approves the provider on submission; there is no onboarding status block for this first-pass journey.
- Successful onboarding submission lands directly at `/osteopathy`.
- After sign-out, a returning user signs in through `/sign-in` and enters the osteopathy provider area; `/osteopathy/settings` is available from there.
- Signed-out visitors who open protected provider routes such as `/osteopathy` or `/osteopathy/settings` are redirected to the public homepage at `/`.
- The legacy `/app` route and `/app/*` routes are removed, and internal links are updated to `/osteopathy/*` equivalents.
