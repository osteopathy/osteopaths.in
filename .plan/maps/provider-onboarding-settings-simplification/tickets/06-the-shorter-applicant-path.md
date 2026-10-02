---
type: grilling
blocked_by: [02, 10]
claimed_by:
---
# Design the Shorter Applicant Path

## Question

Once ticket 02 fixes the minimum an application must contain, the first run is no longer six steps of 52 fields. This ticket decides what replaces it: the steps an applicant sees, in what order, what each says, and what happens when they finish.

The decisions:

- **How many steps, and what each holds.** The current six are About you; Practice & experience; Practice location & contact; Availability & appointments; Services & online presence; Qualifications & credentials. Several may collapse or vanish. A first-time applicant filling a form on a phone is the audience, so the count and the length of each step matter more than their tidy grouping.
- **What the applicant is told up front.** Today's flow does not say how long it takes or what happens next. Should the first screen say "three short steps, then we review it", and should it say what they can finish later? This is the "easier to understand" half of the work for applicants.
- **The draft.** The draft lives in the browser's local storage, keyed by Service. A shorter flow may not need one. Decide whether the draft survives, and what happens to a draft saved under the old six-step shape when an applicant returns after the change.
- **Per-Service overrides.** [Decide the Minimum an Application Must Contain](02-minimum-an-application-must-contain.md) fixed the rule: a Service can only hide optional fields. Of the 11 required fields it left, none is hideable except years in practice, and the optional credentials list is. A shorter list has far less to hide, so decide whether the override mechanism stays as it is, shrinks, or is simplified, and whether a whole step can still be hidden.
- **The end of the flow.** After submission an applicant lands on the onboarding-status page, which today shows pending, approved or rejected states. Under `auto_approve` they are approved at once and the "finish your profile" checklist (ticket 07) is the very next thing they should see; under `manual` they wait. What does each applicant see, and where do they go?
- **What an already-signed-in applicant is asked.** Today they retype an email that must equal their account's, and a full name that is not saved to their account (only a new applicant's name becomes the account name). They also enter a public contact email and phone separately from the verified login number. Decide what the first run asks of someone who is already signed in, and whether a new applicant is asked for the same things.
- **Fields that cannot leave.** Ticket 10 decides which of social links, testimonials, video testimonials and buffers stay in onboarding because no editor exists for them. Whatever it keeps must appear in the step list.
- **The step that verifies the account's phone number.** It was added to step one recently and involves a third-party widget. Does it stay at the start, move to the end, or become optional?

Do not decide *how it looks*; that is for implementation, guided by the settings prototype's findings. Do not decide what the minimum is; that is ticket 02's, and this ticket takes it as given.

## Done when

The applicant's steps are listed in order with what each contains, drawn only from ticket 02's minimum. The opening screen's message is decided. The draft's fate is stated, including old drafts. The override mechanism's fate is stated. The post-submission path is decided for both review modes. The phone-verification step's position is settled.

## Ruled out

Superseded on 2026-10-03. The direction moved from shortening the application form to replacing it with sign-up, and from per-Service hours, places and offerings to ones shared by the person. This question is answered, or no longer asked, by [Person and Service Profiles](../../person-and-service-profiles/map.md). Do not work it.
