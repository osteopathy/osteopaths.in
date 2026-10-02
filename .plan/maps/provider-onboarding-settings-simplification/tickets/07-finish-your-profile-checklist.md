---
type: grilling
blocked_by: [02, 03, 10]
claimed_by:
---
# Design the "Finish Your Profile" Checklist

## Question

The settled direction moves everything an application does not need into a checklist shown after approval, with each item linking to the settings page that edits it. That one sentence is a new concept with several parts that nobody has decided yet.

**Name the concept and fix its meaning.** "Finish your profile", "profile completeness", "setup checklist": pick the canonical term and record it in `CONTEXT.md` per the domain-modeling skill. It must not collide with existing terms: an Application is not a profile, a Public profile is what clients see, and "complete" must not be confused with "approved".

**What is on it.** Drawn from the fields ticket 02 removes from the first run, grouped into items a provider can actually do in one sitting. Likely candidates are weekly hours, offerings, additional Practice locations, credentials, social links and testimonials. Decide the list, the order, and which are required before a client can book versus merely recommended. A provider with no offering and no Schedule window cannot take a booking, so that gap is a real state, not a nicety.

**Where it lives.** The dashboard's job is ticket 04's decision; the checklist is the natural thing for it to show, but it could equally be a card at the top of the settings panel, a banner on the appointments screen, or all three. Decide where it appears and when it stops appearing.

**When is it done.** What marks an item complete: any data present, or a stricter test? Does completing the required items change anything visible, such as the provider appearing in the directory, a booking link becoming active, or a badge on the public profile? Does an incomplete profile gate bookings, or only warn? That interacts directly with ticket 02's decision on whether approval and going live are one gate or two.

**Existing providers.** Providers who finished the long onboarding already have most of this. The checklist must not show them a list of things they have done, and must not claim they are incomplete because the data lives in a different column than a new provider's. State how it treats providers created before the change.

**One editor per thing.** Every checklist item links to the settings page that edits it, and that page is the only editor. Confirm which settings page each item targets, and name any item for which no settings page exists yet and would need one.

## Done when

The concept has a canonical name recorded in `CONTEXT.md`. The checklist's items, order and required-versus-recommended split are listed. Its location and the rule for when it disappears are decided. Completion is defined, along with what completion changes. The treatment of existing providers is stated. Each item names its target settings page, and any missing page is flagged.
