# Decide Returning Sign-In and Provider Landing

Type: grilling
Status: resolved
Blocked by:

## Question

After a user signs out and signs in again, what determines whether they may enter the osteopathy provider area, where should they land, and how should onboarding status, pending review, rejected, and approved provider states affect the sign-in redirect and protected-route behavior?

## Answer

- A successful sign-in for an account created through osteopathy onboarding always lands at `/osteopathy`.
- A provider sign-out navigates immediately to the public homepage `/`.
- The first-pass journey assumes onboarding-created accounts are immediately approved osteopathy providers.
- Accounts without an osteopathy provider profile, along with pending or rejected review states, are deferred to later scope and do not add branches to this journey.
- Protected provider routes continue to send signed-out visitors to `/`, as decided in the journey-state ticket.
