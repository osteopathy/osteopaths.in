---
type: task
blocked_by: []
---
# Feature status list

## Question

Which maps with open tickets describe a feature, and is each one already in the code?

## Done when

Every map with open tickets has a feature description and a status mark below.

## Answer

| Status | Map | Feature | Evidence |
|---|---|---|---|
| ✅ | `client-profile-view` | Shared Client profile screen with edit and merge | `provider-app/clients/detail-page.tsx` |
| ✅ | `provider-phone-otp-verification` | Phone + OTP sign-in and booking verification via MSG91 | `src/features/otp/`, `bookingVerificationMode` |
| 🟡 | `multi-service-platform-impl` | Admin-managed Services, `$service` routing, community room, multi-Service directory | `src/routes/$service/`, `features/services`, `features/service-community` |
| 🟡 | `person-and-service-profiles-build` | Sign-up replaces onboarding, Settings in four tabs, cross-Service booking block | Settings restructure and booking check committed; no Profile approval bar found |
| 🟡 | `events-impl` | Events module: provider management, public pages, registration, check-in, paid Events | `src/db/schema/event/` exists; `$service/events.tsx` is an 8-line stub, no `features/events` |
| 🟡 | `location-engine` | Provider-backed location engine with canonical country/state/city and coordinates | Free-text location still used; no Mapbox code |
| ❌ | `takeout-port` | Rebuild the provider app on Tamagui Takeout for iOS, Android and web | No Tamagui in the repo |
