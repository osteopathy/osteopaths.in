# Define the Phase-One Fixed Provider Tabs

Type: grilling
Status: claimed
Blocked by:

## Question

What is the exact phase-one provider tab contract and how is it protected from customization? The current direction is four non-editable default tabs: Appointments, Clients, Inbox, and Settings. Decide their route ownership, ordering, treatment of the Inbox coming-soon state, and how the old editable three-module bottom-bar preference is retired. Posts such as Articles and Events are deferred from phase one.

## Answer

- Phase one uses four fixed, non-editable provider tabs in this order: Appointments, Clients, Inbox, Settings.
- Appointments is the primary operational tab and owns appointment filters only.
- Clients owns search by client name and phone number.
- Inbox is a fixed route with a coming-soon state for phase one.
- Settings owns provider configuration and account actions: profile photo, personal/profile details, public profile visibility, offerings, credentials, availability, theme preference, notification preference, and sign-out.
- Articles, Events, Testimonials, and other Posts remain outside the phase-one tab bar and are deferred.
- The old three-module editable bottom-bar preference is retired from the phase-one experience; these four tabs are rendered from a fixed navigation contract.

Status: resolved
