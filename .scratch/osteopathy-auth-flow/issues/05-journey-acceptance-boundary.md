# Set the Journey Acceptance and Verification Boundary

Type: grilling
Status: resolved
Blocked by:

## Question

What observable acceptance checks prove the onboarding, sign-out, returning sign-in, `/osteopathy` entry, and `/osteopathy/settings` journey is complete, and which checks belong in unit, integration, or browser-level end-to-end coverage? Define the minimum test data and environment assumptions without implementing the tests yet.

## Answer

- For now, verification is a manual code walkthrough; no unit, integration, or browser-level tests are required as part of this decision record.
- Review the route registrations and auth guards to confirm signed-in users are sent from onboarding/sign-in to `/osteopathy`, signed-out provider access goes to `/`, sign-out navigates to `/`, and legacy `/app` routes and links are removed.
- Review onboarding persistence to confirm a new signed-out account is created on submit, the provider is immediately approved, an existing email produces a generic error, and an incomplete unsigned form restores from same-browser local storage.
- Review settings ownership to confirm profile fields and photo use server persistence, app preferences use device-local storage, and clients, offerings, and availability remain independent panels with independent saves.
- The browser-level end-to-end sequence remains a later verification activity if the team decides to add automated coverage.
