---
type: grilling
blocked_by: []
claimed_by:
---
# Decide When Email Is Verified

## Question

**Decided with the user: email is verified after sign-up** (phone at sign-up, email later with a banner). **An unverified account can do everything except change its email (decided).** **The change-email rule is decided too: the new address is verified first, the old one keeps working for sign-in until then, and the old address is told.** What remains is the options for sending email, which is still a launch dependency for verification itself.

Sign-up is to verify both an email address and a mobile number. Phone verification already works. **The app cannot send email today:** no email provider and no email verification is configured, and even the admin account's email shows as unverified. So verifying email is not a setting to switch on; it is a new dependency, and the question is when it has to exist.

**Decide**
- **Before sign-up completes, or after?** Requiring a verified email before the account exists means the email service must be built and reliable first. Verifying it afterwards, with a banner until it is done, lets sign-up ship on phone verification alone and adds email later. A middle path is to require one verified contact at sign-up (the phone) and the second within a set time.
- **What the unverified state allows.** If email is verified later, what can an unverified account do: edit the profile, be reviewed, go live, take bookings? Decide whether review can start without it.
- **Changing email.** The settled design lets a person update their email in Account settings. A change must be verified too, and the old address should be told. Decide the rule and what happens to sign-in in between.
- **What it needs.** Gather the options during the session: an email delivery service that works from this app's runtime (it runs on Cloudflare Workers), the sign-in library's own email-verification and change-email support, whether the existing mobile-verification vendor offers email, cost and a sending domain. State a recommendation with what it costs to adopt.

This ticket decides the *timing and the rule*, and what must exist before launch. It does not build the email service.

## Done when

The timing of email verification is decided with its reason. The unverified state's permissions are written down. The change-email rule is decided. The options for sending email are listed with a recommendation and the lead time to adopt it, so the handoff knows whether it is a launch blocker.

## Answer

Decided with the user on 2026-10-03.

- **Timing:** phone is verified at sign-up; email afterwards, with a banner until done.
- **Unverified state:** can do everything except change its email.
- **Change email:** the new address is verified first; the old one keeps working for sign-in until then, and is told.
- **Sender:** MSG91 email (already the OTP vendor). The free plan allows 5,000 emails a month; Starter is ₹2,000 a month for 100,000. Cloudflare Email Sending (public beta since April 2026, $0.35 per 1,000 after 3,000 free, needs the $5 Workers Paid plan) is revisited after general availability. The sender sits behind one send function so switching is small.
- **Verification code:** the user confirmed MSG91's OTP widget is already configured for email, so verifying an email reuses the phone flow with an email identifier. The code today only drives it with phone numbers, so the work is wiring, not a new vendor, and email verification is not blocked on a sending domain.
- **Still needs a real sender:** the notice to the old address when email changes. That is a plain email; use MSG91 email, which needs its sending domain verified, or leave the notice out of the first release.
