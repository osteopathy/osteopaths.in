# Grounding facts (gathered 2026-10-27)

Read before working any ticket. Re-check anything that matters; sources move.

## What Takeout is

Sources: https://takeout.tamagui.dev/docs/intro, https://takeout.tamagui.dev/docs/getting-started, https://github.com/tamagui/takeout2 (README).

- A free starter, MIT licensed. It is a marketing website plus, underneath it, a social feed app (email and password login, posts, comments, profiles, account settings) on web and React Native.
- **One v2** for file-based routes, loaders, static generation and server rendering on web, with Vite for native builds. **Tamagui v3** shares tokens, components and responsive layouts across web and React Native. **takeout-ui** is the starter's own component package.
- **Better Auth** for email and password sign-in and sessions. **Drizzle** for the SQLite schema and migrations.
- **Lime Sync** adapts Zero's client and query model to Cloudflare Durable Objects; its Rust sync engine (`orez-lite`) runs as WebAssembly in its own Durable Object. The Zero client and `on-zero` helpers give typed queries and optimistic mutations.
- **Deploys to Cloudflare**: the app worker, one SQLite Durable Object owning users, sessions, posts and comments, the sync worker, and an R2 bucket for uploads. GitHub Actions builds and deploys on push to main.
- **Native**: One builds iOS and Android **without Expo**. iOS needs macOS and Xcode; Android needs JDK 17 and the Android SDK. Commands: `bunx one prebuild --platform ios`, `bunx one run:ios`, and the same for android. The docs describe 100% native UI through React Native with SwiftUI on iOS and Jetpack Compose on Android, native navigation, and access to cameras, maps, notifications, haptics and secure storage.
- **Toolchain**: Bun 1.4.2 or newer and Node 24.16 or newer. Folders: `app/` routes, `features/`, `interface/`, `data/` (queries and mutations), `database/` (schema and migrations).
- Native builds in the starter's own repo are "manual and out of scope for the web cutover". Its docs record a cutover from Expo and Uncloud, so the template itself moved stacks recently.

## What our app is

> **Corrections from ticket 02 (counted again with `find` and `wc`, 2026-10-27):** `src/` is 72,920 lines of TypeScript and TSX including 6,539 lines of tests; the 66,000 below excluded tests, generated route code and migrations, so the two are not the same measure. There are 65 route modules (66 files, one a test). The provider app is about 11,800 lines in total. Full counts and method are in [02-our-app-against-takeout.md](02-our-app-against-takeout.md).

Measured from the repository on 2026-10-27.

- About 66,000 lines of TypeScript and TSX in `src/`. 269 TSX files, 281 other TypeScript files. 64 route files. 30 files hold `createServerFn` server functions.
- **UI**: Tailwind v4 with about 4,237 `className` uses, shadcn-style primitives on `@base-ui/react`, `vaul` drawers, `cmdk`, `sonner`, `motion`, `recharts`, `@hugeicons`. A custom form library in `src/components/form`. TanStack Table v9 data tables. A Tiptap rich text editor (article writing).
- **Framework**: TanStack Start and Router, TanStack Query, TanStack Form, deployed to Cloudflare Workers (`wellbeing` for the multi-service build, `osteopaths-in` for the older production site, with different databases).
- **Data**: Drizzle ORM on libSQL (Turso). Booking uses serialized write transactions to avoid double booking. Multi-service model: one person, one Service provider profile per Service, with a cross-Service "one person, one moment" check.
- **Auth**: better-auth with a phone number plugin and MSG91 OTP through a web widget.
- **Other**: UploadThing for files, PartyKit for realtime community chat, Razorpay (test mode), MSG91 and a planned WhatsApp and email notification system, a resvg-wasm OG image route, planning pages (`/launch-plan`, `/launch-risks`, `/notifications-plan`, `/proposition`).
- **Overlap with Takeout**: Better Auth, Drizzle, Cloudflare Workers. **Everything else differs**: framework, UI layer, database and sync model, upload service, realtime service.
- **Earlier mobile work**: the branch `feature/provider-mobile-app` (July 2026) was a mobile-first web area at `/app` with a bottom tab bar. It became the current provider app. There is no earlier native attempt.

## Provider app shape today

Four tabs: Appointments, Clients, Inbox, Settings. Settings groups: General (Profile, Locations, Availability), Practice Settings, Content (Articles, Events, Testimonials, Credentials), Insights (Analytics, Activity Log), System Settings, then Sponsor, Feedback, Sign out. A Service switcher at the top of Settings.
