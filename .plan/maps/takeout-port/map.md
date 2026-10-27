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

- [What Takeout is and what adopting it commits us to](tickets/01-what-takeout-is-and-assumes.md): MIT and clone-and-own with no upstream update path, so we would own the UI package and every dependency bump. The stack moves very fast and is close to one maintainer, and the sync engine is young with no outside production users found. Native means React Native with bound SwiftUI and Compose pieces; signing and native CI are undocumented. The whole app lives in one SQLite Durable Object (10 GB), with no aggregates, group-by, full-text search or offline writes in the query model.
- [Our app, part by part, against Takeout's stack](tickets/02-our-app-against-takeout.md): the provider app is about 11,800 lines and about 25 screens. Drizzle tables, server domain logic with its tests, and the form config and validation carry over; every screen's JSX and styling, the form renderers, and the OTP flow are rebuilt. Fifteen unknowns are listed, led by booking transactions on Zero, native rich text and phone OTP.
- [What a native provider app needs that the web app never did](tickets/03-native-gaps-and-store-rules.md): most capabilities already have native modules (push, pickers, secure storage, sharing). Razorpay's React Native SDK is the riskiest gap and needs a one to two day trial. Both stores want a legal entity or organization account for health apps, in-app account deletion, and a demo login. Roughly 19 to 28 developer days for the technical gaps and 6 to 10 for store work, by the agent's own estimate.
- [Which data layer](tickets/05-which-data-layer.md): full move to Takeout's synced database, one Durable Object per deployment, booking as a `ctx.tx` mutator, plain SQL endpoints for reports, chat as synced rows, public site through server endpoints, scripted copy then delete Turso, nightly R2 export plus 30-day recovery. Recommendation was to keep Turso; the user chose the move.
- [What the first release contains](tickets/06-first-native-release.md): release 1 is the web version only, for osteopaths.in first (wellbeing later); all 25 provider screens including article editing, no page content editing; native iPhone and Android apps follow in a later release, once the publisher/legal-entity question is answered.

## Not yet specified

- **The public site and SEO.** Takeout renders public pages statically; whether profile pages, the sitemap, the OG image route and city pages keep their search reach when they move, and whether the public site stays on the current stack longer.
- **The admin console.** Its place after the provider app moves, and whether its cross-provider queries survive a per-user data layer.
- **The patient app.** Whether patients get a native app too, and what from the provider app it reuses.
- **The multi-service model in the new data layer.** The person and Service provider profiles, the cross-Service booking check and the Activity log events must carry over; how depends on the data layer ticket.
- **Testing and builds for native.** Device testing, continuous builds and signing without Expo, store accounts, review times and release steps.
- **Crash reporting, analytics and updates.** How the native app is monitored and how fixes reach phones between store releases.
- **Native release (phase 2).** Which of Android and iPhone goes first, and what that release contains; waits on release 1 and the lawyer.
- **Store accounts and the legal entity.** The user will ask a lawyer whether an entity exists. Apple and Google both ask for an organization account for health apps; whether and how soon one exists, and the lead time in India.
- **Razorpay Route eligibility.** A turnover requirement and a written use case; whether we qualify decides how marketplace payments work in the app.
- **In-app purchases.** Whether selling events or provider subscriptions inside the app triggers Apple or Google billing rules.
- **Chat transport.** Whether the community chat stays on PartyKit or moves to synced rows.
- **How the public site's separate Worker reaches the database.** Service binding to the app's `+api` routes versus a direct Durable Object binding; settled by the switch-over ticket.
- **The planning pages.** Whether `/launch-plan`, `/launch-risks`, `/notifications-plan` and `/proposition` move or stay.
- **Languages and accessibility on native.**

## Out of scope

- Writing the port. This map ends at an implementation-ready plan.
- Changing product features, the booking rules or the data model's meaning.
- The public launch and its marketing, which `/launch-plan` covers.
- Building the WhatsApp and email notifications, which have their own plan.
