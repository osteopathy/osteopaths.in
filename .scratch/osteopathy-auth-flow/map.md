# Osteopathy End-to-End Auth and Settings Decision Record

## Destination

A decision record that locks the intended end-to-end osteopathy provider journey before implementation planning: onboarding and account creation, signing out and signing in again, landing in the provider area at `/osteopathy`, and using `/osteopathy/settings`.

## Notes

- Domain: service-scoped provider access, currently defaulted to osteopathy.
- Existing route anchor: `/osteopathy`; settings is `/osteopathy/settings`.
- The old `/app` route and some `/app/...` links are slated for removal as part of the downstream implementation.
- Consult the local frontend-development guidance for route ownership, feature slices, shared forms, and responsive settings workflows.
- This map records decisions only. Implementation and end-to-end test execution are downstream work unless a ticket explicitly says otherwise.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Define the Osteopathy Journey States and Transitions](issues/01-journey-state-transitions.md) — onboarding immediately approves and enters `/osteopathy`; protected provider access redirects signed-out visitors to `/`; legacy `/app` routes are removed.
- [Decide Onboarding Identity and Repeat-Visit Behavior](issues/02-onboarding-identity-and-repeat-visit.md) — onboarding is signed-out only; signed-in users return to `/osteopathy`, existing emails get a generic error, and incomplete forms restore from same-browser local drafts.
- [Decide Returning Sign-In and Provider Landing](issues/03-returning-sign-in-and-landing.md) — approved onboarding accounts sign in to `/osteopathy`, sign-out goes to `/`, and non-provider or review-state accounts remain later scope.
- [Define the First Osteopathy Settings Contract](issues/04-settings-scope-and-persistence.md) — settings combines server-persisted profile data with device-local app preferences; clients, offerings, and availability are independent panels with independent saves.
- [Set the Journey Acceptance and Verification Boundary](issues/05-journey-acceptance-boundary.md) — this phase uses a manual code walkthrough; automated tests are deferred.

## Not yet specified

- How the service abstraction should behave when a second provider service is introduced beyond osteopathy.
- The exact authenticated landing and navigation contract for provider users versus ordinary signed-in users beyond the first-pass `/osteopathy` destination.
- The automated browser-level coverage and environment strategy for the final journey, deferred beyond this decision record.

## Out of scope

- Building new provider modules unrelated to the onboarding, authentication, route transition, or settings journey.
- Changing osteopathy application review policy or manual verification rules.
- Designing a general multi-service marketplace experience beyond decisions needed to preserve the `/[service]/` direction.
