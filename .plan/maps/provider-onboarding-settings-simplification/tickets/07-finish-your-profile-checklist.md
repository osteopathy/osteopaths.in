---
type: grilling
blocked_by: [02, 03, 10]
claimed_by:
---
# Design the "Finish Your Profile" Checklist

## Question

The settled direction moves everything an application does not need into a checklist shown after approval, with each item linking to the settings page that edits it. That one sentence is a new concept with several parts that nobody has decided yet.

**Name the concept and fix its meaning.** "Finish your profile", "profile completeness", "setup checklist": pick the canonical term and record it in `CONTEXT.md` per the domain-modeling skill. It must not collide with existing terms: an Application is not a profile, a Public profile is what clients see, and "complete" must not be confused with "approved".

**What is on it.** Drawn from the fields ticket 02 removes from the first run, grouped into items a provider can actually do in one sitting. Likely candidates are weekly hours, offerings, additional Practice locations, credentials, social links and testimonials. Decide the list and the order. [Decide the Minimum an Application Must Contain](02-minimum-an-application-must-contain.md) settled that the checklist gates nothing: the first run already covers everything a bookable profile needs (name, address, contact phone, hours, and a Service-set default offering), so every item here is polish and none is required before a client can book. Candidates are the bio, practice name, the services beyond the default, social links, testimonials, WhatsApp and the links. Seven fields (current professional status, stage of training, role, practice setting, practice model, clients you work with, approximate clients seen) have no consumer anywhere; decide whether they are listed at all.

**Where it lives.** The dashboard's job is ticket 04's decision; the checklist is the natural thing for it to show, but it could equally be a card at the top of the settings panel, a banner on the appointments screen, or all three. Decide where it appears and when it stops appearing.

**When is it done.** What marks an item complete: any data present, or a stricter test? Does completing the items change anything visible at all, such as a badge or a hidden banner? Ticket 02 decided there is one gate, so completing the checklist cannot change whether a provider is listed or bookable; the only open question is whether it changes anything cosmetic, or nothing.

**Existing providers.** Providers who finished the long onboarding already have most of this. The checklist must not show them a list of things they have done, and must not claim they are incomplete because the data lives in a different column than a new provider's. State how it treats providers created before the change.

**One editor per thing.** Every checklist item links to the settings page that edits it, and that page is the only editor. Confirm which settings page each item targets, and name any item for which no settings page exists yet and would need one.

## Done when

The concept has a canonical name recorded in `CONTEXT.md`. The checklist's items and order are listed, with no required-versus-recommended split, since ticket 02 made every item optional polish. Its location and the rule for when it disappears are decided. Completion is defined, along with what completion changes. The treatment of existing providers is stated. Each item names its target settings page, and any missing page is flagged.

## Ruled out

Superseded on 2026-10-03. The direction moved from shortening the application form to replacing it with sign-up, and from per-Service hours, places and offerings to ones shared by the person. This question is answered, or no longer asked, by [Person and Service Profiles](../../person-and-service-profiles/map.md). Do not work it.
