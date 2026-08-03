# Decide Client Access and Identity

Status: resolved
Type: grilling

## Question

Should phase-one public booking require a client account, or support anonymous clients? The current direction from the breadth discussion is to require sign-in, but the exact identity boundary and behavior for signed-in users must be settled before implementation planning.

## Answer

- Phase one does not require client sign-in or client account creation.
- Public clients remain anonymous and are identified by their normalized phone number.
- Only service providers authenticate through sign-in/sign-up.
- Persisted `platform` and `both` bookings create or reuse the provider-owned client record and link the appointment to it.
- Public WhatsApp-only requests do not create appointments or require a user session.
