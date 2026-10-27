# Port the provider app to Tamagui Takeout

## Destination

A decided, sequenced, implementation-ready plan to rebuild Carepath's **provider app** in the Tamagui Takeout stack (One 2 and Tamagui) so it ships as **native iOS and Android apps** and a web app from one codebase, with a switch-over at the end. Decided clearly enough that an implementation map can build it without reopening it: the stack mapping, the data layer, native versions of sign-in, payments and notifications, how the UI moves, the first native release's contents, the switch-over, and the effort and schedule options. The public site, the patient app and the admin app are later; this map plans only how they will be reached from here.

## Notes

- **Plan first, build later.** This map decides; an implementation map builds. No code in `src/` changes because of this map.
- **Settled with the user (2026-10-27). Do not reopen.**
  - **Why:** real native iOS and Android apps. Not primarily live sync, nor cheaper infrastructure, nor only a shared codebase.
  - **Scope:** the provider app first. The public profile and booking site, the patient experience and the admin console follow later.
  - **Approach:** rewrite in the Takeout template and switch over at the end. Not build-alongside, and not adopting Takeout's pieces inside the current app.
  - **Timing:** not decided. The map gives options and costs; the user picks when, relative to the 15-week launch plan (`/launch-plan`), after seeing them.
- **Read first:** [assets/00-grounding-facts.md](assets/00-grounding-facts.md) holds what Takeout is, what our app is, and the sources.
- **Constraints to carry:** one person with occasional help; the product is mid-launch on the current stack (`wellbeing`, with `osteopaths-in` as the older site on a separate database); an existing multi-service model and a booking system that depends on serialized write transactions; providers are mostly in India, so phone OTP, WhatsApp and Razorpay matter.
- The user prefers decisions asked through the interactive question tool, with short replies.
- Vocabulary follows `CONTEXT.md` (Service, Service provider, Offering, Appointment and so on).

## Decisions so far

## Not yet specified

- **The public site and SEO.** Takeout renders public pages statically; whether profile pages, the sitemap, the OG image route and city pages keep their search reach when they move, and whether the public site stays on the current stack longer.
- **The admin console.** Its place after the provider app moves, and whether its cross-provider queries survive a per-user data layer.
- **The patient app.** Whether patients get a native app too, and what from the provider app it reuses.
- **The multi-service model in the new data layer.** The person and Service provider profiles, the cross-Service booking check and the Activity log events must carry over; how depends on the data layer ticket.
- **Testing and builds for native.** Device testing, continuous builds and signing without Expo, store accounts, review times and release steps.
- **Crash reporting, analytics and updates.** How the native app is monitored and how fixes reach phones between store releases.
- **The planning pages.** Whether `/launch-plan`, `/launch-risks`, `/notifications-plan` and `/proposition` move or stay.
- **Languages and accessibility on native.**

## Out of scope

- Writing the port. This map ends at an implementation-ready plan.
- Changing product features, the booking rules or the data model's meaning.
- The public launch and its marketing, which `/launch-plan` covers.
- Building the WhatsApp and email notifications, which have their own plan.
