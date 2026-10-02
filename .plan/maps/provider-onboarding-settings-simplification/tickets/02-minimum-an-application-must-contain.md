---
type: grilling
blocked_by: [01]
claimed_by:
---
# Decide the Minimum an Application Must Contain

## Question

The settled direction is "ask only what review needs". That sentence hides two different minimums, and under one of the two review modes they collide.

**What a reviewer needs** to decide whether to approve: who this person is, that they practise, and enough credibility to trust them. This is the minimum under `manual` review.

**What a live profile needs** to appear in the directory and take a booking: a name, a location the directory can filter by, at least one Offering, a Practice location, a Schedule window. This is the minimum under `auto_approve`, because there the provider row and its public profile are created the moment the application is submitted, with no human in between.

These can be the same set, or the live-profile set can be larger. If it is larger, a Service in `auto_approve` mode would either force the long form back on every applicant, or publish a thin profile that cannot take a booking, or need a separate "publish when ready" step between approval and going live. That third option is a new concept and a real trade-off, so it is the heart of this ticket, not a footnote.

Decide, using the field-by-consumer table from ticket 01:

- **The minimum for review**, field by field, with the reason each field is in it.
- **Whether a profile can exist and be reviewed without being live.** If yes, what gates "live", and does an approved-but-incomplete provider appear in the directory, appear greyed, or stay hidden until the checklist (ticket 07) is done? If no, the live-profile minimum becomes the floor for every applicant and the "short first run" shrinks accordingly.
- **How per-Service overrides interact.** A Service can hide a field today. Can a Service *add* a required field to the minimum, or only remove optional ones? Does the minimum differ by Service at all?
- **What happens to data a Service's reviewers currently rely on** that would move out of the first run — credentials, testimonials, video testimonials. If reviewers use them to judge trust, dropping them from the application changes review quality, and that is a cost to state, not hide.
- **Credential evidence is required but unreviewable.** [Map What Each Onboarding Field Feeds](01-what-each-onboarding-field-feeds.md) found that every credential must carry an uploaded document, yet the admin review screen shows only credential titles and no admin screen can open the file, and only the first of up to five files is even kept. Decide whether review should see the evidence (a small, in-scope change to what the screen shows, not a redesign) or whether the requirement should go. Do not leave a required upload that nobody can look at.
- **The default offering.** Every provider already gets an offering created for them, "Osteopathy Consultation" at 60 minutes and price 0, whatever they list, and that name is hardcoded for every Service. If the services list leaves the first run, that default is the only offering a client would see, so its name has to come from the Service. Decide that as part of the minimum, since it is what makes dropping the list safe or not.
- **The reviewer already sees very little.** Only 10 of the 52 fields reach the review screen. The minimum is not constrained by what reviewers use today; decide it from what review *should* judge, and say which of the nine fields a reviewer never sees were nonetheless doing a job.
- **The identity fields already collected elsewhere.** Email must match the signed-in account and phone is verified in step one; these are not "asked" in the usual sense. Confirm they stay as they are.

## Done when

The minimum for review is a stated list of fields. The relationship between review and going live is decided: a single gate, or two, with the second one's condition and what the directory shows in between. The `auto_approve` collision is resolved explicitly. The rule for how a Service's overrides adjust the minimum is stated. Any review-quality cost of removing credentials or testimonials from the first run is named and accepted or rejected. The credential-evidence requirement has a disposition: shown to reviewers, or removed. The default offering's name is decided, so that the services list can safely leave the first run or is explicitly kept.

## Answer

Decided with the user across three rounds, on 2026-10-02. Field numbers refer to [Onboarding fields and what depends on each](../assets/01-onboarding-field-consumers.md).

### One gate

Approval makes the provider **Public and bookable at once**. There is no Unlisted waiting state and no separate "publish" step, so the minimum for review and the minimum for a live profile are the same set. Under `manual` review an admin sees exactly what `auto_approve` would publish, and the `auto_approve` collision is resolved by making the first run cover everything a bookable profile needs: the first run asks for the address, hours and contact that booking depends on, so the profile that appears is never thin in a way that blocks a booking.

The checklist therefore **gates nothing**. It is polish after the profile is already live.

### The first run: 11 required fields, down from 52

| Asked, required | Field # |
|---|---|
| Full name | 2 |
| Profile photo (stays required, as today) | 1 |
| Street address, country, state, city | 13, 14, 15, 16 |
| Public contact phone | 18 |
| Years in practice | 21 |
| Opening hours, simple form only: opens, closes, working days | 24, 25, 26 |

Plus the account steps that are not application fields: the verified private login phone, and for a new account a password and confirmation.

**Asked, optional:** a list of credentials. Each credential asks only for its **name, issuer and one document** (#45, #47, #51). The document is required for every credential added. No credential is required to apply; reviewers decide.

**Not asked, taken from the account:** the sign-in email (#4) is never retyped, because new applicants give it once when creating the account. The public contact email (#19) defaults to it, and is changed later in settings if needed.

**Not asked, with a default:** time zone (#28, from the browser) and the availability mode (#23, always the simple form).

### What leaves the first run: 35 fields

Every other field leaves, and **none is deleted**: each remains editable where an editor exists. The 34 listed below, plus the time zone (#28), which is defaulted from the browser and not asked, make the 35. Together with the 14 asked and the three that are taken from the account or fixed (#4, #19, #23), that accounts for all 52.

- **Edited later on an existing settings page:** practice name (#3), bio (#5), step 2 (#6 to #12), postal code (#17), WhatsApp (#20), approximate clients seen (#22), detailed weekly schedule (#27), booking and map links (#31, #32), the services list (#33 to #37), and the credential extras (#46, #48, #49, #50, #52).
- **No editor exists** (ticket 10 decides each): buffers (#29, #30), testimonials (#38 to #40), video testimonials (#41, #42), social links (#43, #44).
- **No consumer anywhere** (#6 to #10, #12, #22): these leave the first run and are not asked again unless ticket 07 chooses to list them on the checklist. Nothing reads them.

### The default offering

Every provider keeps getting one default offering, and the services list leaves the first run because of it. Its details are set **per Service by that Service's admin**: name, duration and price.

- A Service whose admin has not set one falls back to **"<Service name> Consultation", 60 minutes, price 0**, so no Service shows "Osteopathy Consultation" unless it is the osteopathy Service.
- Currency stays INR, as today, unless the setting is widened.
- This is a **new Service setting** and a requirement of the implementation map. It is not built here.

### Credential evidence

Reviewers can open each credential's document from the review screen, and it stays required for every credential added. The uploader accepts **one file per credential**, matching what is stored today (the first of up to five), unless the implementation widens storage to keep several. This is a small change to what the screen shows, not a redesign.

### Per-Service overrides

A Service can **only hide** whitelisted optional fields, as today. It cannot add requirements. Of the fields still asked, only **years in practice and credentials** are hideable; name, photo, address, contact and hours are not. The whitelist entries for fields that left the first run become moot and can be pruned.

### Review-quality cost

None for review. Reviewers never saw photos, step 2, testimonials, social links or the detailed schedule. For new applications the review screen's "bio" and "services offered" lines will be empty, since neither is asked. The real cost falls on the public profile: it launches without a bio, testimonials, social links and any offerings beyond the default, until the provider adds them. Ticket 07 and ticket 10 own that.

### Vocabulary

"Application" is now defined in `CONTEXT.md`: a person's request to become a Service provider in one Service, decided by review or automatically, with approval creating the provider and Public profile. It is deliberately not called a registration, which is already an Event term.

### What this hands on

- **Ticket 06:** build the applicant path from the 11 fields above. What a signed-in applicant is asked about their name is still its decision.
- **Ticket 07:** the checklist gates nothing, so it has no required-versus-recommended split that affects visibility or booking.
- **Ticket 08:** the fields in both the first run and a settings page are photo, address, contact phone, years in practice, hours (simple here, a weekly editor in Availability) and credentials.
- **Ticket 09:** the handoff must include the new Service default-offering setting, the review screen showing credential documents, the one-file uploader, and removing the detailed schedule from the first run.
- **Ticket 10:** keeping a field in onboarding now means adding to a deliberately short form, so it needs a stronger reason than before.
