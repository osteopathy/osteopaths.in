# Ticket 01 findings: what Takeout is and what adopting it commits us to

All sources read on **2026-10-27** (the day of writing). Status tags: **[C]** confirmed in a source I read, **[U]** unknown (not found in a primary source), **[I]** my inference, labelled as such. Fetching was done through a page-summarising fetch tool, not a browser, so quoted wording is the tool's rendering. Where I quote, it is short.

Note on sources: `takeout.tamagui.dev/docs/intro` and `/getting-started` returned nothing useful (client-rendered). The same pages live in the repo as `docs/intro.mdx` and `docs/getting-started.mdx`, which I read instead. That they match the website is **[I]**.

## Sources and versions

| Thing | Version seen | Source |
|---|---|---|
| Takeout repo `tamagui/takeout2` | package.json `0.0.1`, MIT, public, created 2025-10-24, last push 2026-10-27, 33 stars, 1 fork, 3 open issues | https://api.github.com/repos/tamagui/takeout2 |
| One (`onejs/one`) | v2.11.4 (2026-10-27); 4,622 stars, 40 open issues, created 2023-10-02 | https://github.com/onejs/one/releases , https://api.github.com/repos/onejs/one |
| Tamagui | 3.1.5 (Takeout pin); repo 14,285 stars, 94 open issues, created 2020 | https://github.com/tamagui/takeout2/blob/main/package.json , https://api.github.com/repos/tamagui/tamagui |
| Lime Sync / `orez-lite` | npm latest 0.16.20 (repo `natew/orez`, 61 stars, created 2026-02-09, MIT) | https://registry.npmjs.org/orez-lite , https://github.com/natew/orez |
| `takeout-ui` | 0.1.0, MIT, lives in `packages/takeout-ui` of the repo | https://raw.githubusercontent.com/tamagui/takeout2/main/packages/takeout-ui/package.json |
| React / React Native | 19.3.0 / 0.88.0 | Takeout package.json |
| Better Auth | `@better-auth/core` 1.6.30 (we are on `^1.6.23`) | Takeout package.json, our package.json |
| Drizzle | "beta" builds of drizzle-orm and drizzle-kit (we are on `^0.45.1`) | Takeout package.json |
| Vite / TypeScript / Wrangler | 8.2.2 / 7.0.2 / 4.114.0 | Takeout package.json |
| Bun / Node | Bun 1.4.2+ (CI pins 1.4.4), Node >=24.16 (CI 24.16.0) | README, `.github/workflows/ci.yml` |

Repo layout seen (top level): `app auth data database docs features helpers interface packages patches plans public scripts skills tamagui .github`, plus `wrangler.jsonc`, `vite.config.ts`, `orez-lite.config.ts`, `react-native.config.cjs`, `AGENTS.md`. `packages/` holds `takeout-better-auth, takeout-mdx, takeout-native, takeout-notifications, takeout-swipeable, takeout-ui`.

## 1. How the template is adopted

- **[C]** MIT licence, "Copyright (c) 2024-present Tamagui LLC". Source: https://raw.githubusercontent.com/tamagui/takeout2/main/LICENSE
- **[C]** The repo is a normal public repo (`private: false`) with its own history, `package.json` name `takeout`, version `0.0.1`. `docs/publishing.md` says "no paid tier, support service, or npm release".
- **[C]** `takeout-ui` and the other `takeout-*` packages are **inside the repo** (`packages/`), not on npm (the registry returned 404 for `takeout-ui`). So after cloning we own and maintain the UI package, the auth wrapper, native helpers and notifications package ourselves.
- **[C]** The template's own commit history is almost entirely automated dependency bumps ("chore: upgrade Takeout to published One 2.11.4", "upgrade the complete Tamagui family to 3.1.5"), one pull request each, up to several per day. Source: https://api.github.com/repos/tamagui/takeout2/commits
- **[U]** Whether there is an upstream-sync mechanism or update bot for adopters. I found none in the README, docs, workflow list (only `ci.yml`) or AGENTS.md. Whether GitHub's "use this template" flag is set: not checked. Treat it as **clone and own, no upstream flow**.
- **After day one we own [I]:** the whole repo including our fork of `takeout-ui`, `patches/` (custom patches to `react-native-reanimated` and `react-native-keyboard-controller` are in the package.json), the CI workflow, the deploy script `scripts/deploy-cloudflare.ts`, the auth demo identity code, and every dependency bump.
- **[C]** Also stated in `docs/dependency-upgrade-plan.md` (a record of the 3.1.4 bump): a "stale upstream React Native patch" and missing orez source maps were known and tolerated. Source: https://raw.githubusercontent.com/tamagui/takeout2/main/docs/dependency-upgrade-plan.md
- **[C]** Open issue #57: "Demo login is enabled by default in production builds" (hardcoded demo credentials usable even if the button is hidden). A security hole in the template that we would have to remove. https://api.github.com/repos/tamagui/takeout2/issues?state=open

## 2. Maturity and risk

**Release cadence [C].** One went 2.7.2 on 2026-10-15 to 2.11.4 on 2026-10-27: roughly 25 releases in 12 days (PR list shows 2.7.2, 2.7.3 ... 2.7.7, 2.8, 2.9, 2.10, 2.11.x). Tamagui went 3.0.13 (10-15) to 3.1.5 (10-26). React Native moved to 0.88 and React to 19.3 in One 2.8 (PR #86, 2026-10-17). This is a very fast-moving stack. One 2.11.0 (2026-10-25) was a "major release adding macOS and Linux native platforms", i.e. big scope changes in minor versions. Sources: https://github.com/onejs/one/releases , https://api.github.com/repos/tamagui/takeout2/issues?state=all

**Maintainers [C].** Everything points at one person, Nate Wienert (`natew` / `nwienert`): all Takeout commits, the `orez-lite` npm maintainer list (single maintainer), the One repo copyright. The commit messages and the "dependency-upgrade-plan" doc read as machine-assisted work under his review ("Independent review by parent ..." in the doc). Tamagui LLC is the legal owner named on the licence. Bus factor: **[I]** one human.

**Lime Sync / `orez-lite` [C]:**
- The repo description for `natew/orez` is "Zero on PGLite and SQLite-WASM - An experimental dev server to run Postgres and Zero Sync in dev mode instantly and easily with no configuration" (created 2026-02-09, 61 stars, 2 open issues). `orez-lite` npm description: "SQLite and Rust sync engine for Zero applications". Latest 0.16.20, with canary builds. Pre-1.0.
- The `orez-lite` README states limits: storage retention is off by default, nested transactions through the same factory are rejected, status/metrics reset on object eviction, and it gives no performance, size or scalability numbers.
- Takeout open issue #58: "orez-sync-executor: PostgreSQL CRUD writes never coerce values - every mutation touching a timestamp column fails". It names a Postgres path, so it may not apply to the SQLite path Takeout uses now; **[U]** whether it is stale. It still shows the sync layer has had breaking write bugs.
- `publishing.md` says Lime Sync is "the public name" while "the implementation package stays as `orez-lite`" (naming in flux).
- **[U]** Any named production user of Lime Sync / orez-lite other than takeout.tamagui.dev itself. I found none.

**takeout-ui [C]:** version 0.1.0, one package in the template repo, "Wired-up interaction patterns above Tamagui: one global overlay host for dialogs, sheets, popovers, and tooltips." No standalone docs, not on npm.

**One [C]:** 4,622 stars, 40 open issues, created Oct 2023, so about three years old; v2 line is recent. Its licence file bundles several licences (MIT for Nate Wienert 2023, plus MIT/BSD-3 notices for Callstack, Evan Bacon, Expo and others); GitHub labels the licence "Other". Source: https://raw.githubusercontent.com/onejs/one/main/LICENSE
**[U]** Named production apps built on One 2 native. Not found in what I read.

**Takeout's own stability [C].** The starter has been moved twice. `publishing.md` records moving Takeout "to the new version" (One 2, Tamagui 3, Lime Sync, Durable Objects) and data transferred "from Supabase" (five users, seven posts). PR #84 corrects "native bundler in introduction". Grounding facts also noted a cutover from Expo and Uncloud. The cutover happened days before our reading: the template went from Supabase to Cloudflare, and Expo to One's own native build, in the same period as the 2.7 to 2.11 burst. **[I]** The template is a moving target, and its native path is the newest part.

**Native and Cloudflare issues [C]:** open issue #61: "Metro mode dev: expo run:ios starts a shadow dev server on one's port; native route loaders serve web-transformed ESM; reanimated relaunch assert" (a dev-mode bug; it mentions Expo, so Expo tooling is still in the picture in some mode). I did not find an open issue about Cloudflare deploys; the repo only has 3 open issues, so absence says little. Source: https://api.github.com/repos/tamagui/takeout2/issues?state=open

**Native verification [C]:** The CI workflow has no native build ("No native compilation"). `publishing.md`: "native and TestFlight builds outside this web cutover." `dependency-upgrade-plan.md` lists "native builds and device testing" as excluded from the validation. So **the template's own continuous tests do not build or run the native apps** (what I saw). **[U]** whether native builds were tested by hand at these versions.

## 3. Native in practice

- **What "100% native" means [C]:** `docs/intro.mdx`: "One 2 gives you 100% native UI through React Native, SwiftUI on iOS, and Jetpack Compose on Android." The One native README (read at v2.7.4) clarifies the mechanism: React owns state in JavaScript; SwiftUI and Compose views are **bound components** (One generates 80+ SwiftUI wrappers, e.g. Picker, DatePicker, Sheet, Map, Tabs) exposed as `One.iOS.*` and `One.Android.*`; they sit alongside normal React Native views via Fabric. Source: https://unpkg.com/one@2.7.4/src/platform/README.md . So it is **React Native with optional native-UI components**, not a rewrite in Swift/Kotlin.
- **Limits stated there [C]:** iOS floor 17 (some components 26+); Android Compose needs the New Architecture; the Android Compose set is small (Column, Row, Box, Text, Button, Switch, TextField, Slider, AlertDialog, Dialog, ProgressIndicator); SwiftUI NavigationLink/NavigationDestination are unbound. Android parity with iOS is therefore much lower than "100% native" suggests. Most of Takeout's screens use Tamagui and React Native views (`PageScrollView`, `PageVirtualList`, per AGENTS.md); **[I]** SwiftUI/Compose is used where wanted, not everywhere.
- **Build needs [C]:** iOS requires macOS and Xcode; Android needs JDK 17 and the Android SDK; commands `bunx one prebuild --platform ios`, `bunx one run:ios`, android likewise (README, AGENTS.md). One's marketing text states "Expo is not required" while remaining compatible with Expo modules (third-party summary, https://www.everydev.ai/tools/one/llms.txt, not primary; treat as **[I]**). The One docs intro says native builds use **Rolldown** as bundler (https://onestack.dev/docs/introduction).
- **Signing and continuous builds without Expo [U].** The getting-started doc "does not cover native build requirements, signing processes" (my read of its content). `publishing.md` says "native signing" is unchanged and out of scope. No EAS-like service, Fastlane config or native CI workflow was seen. We would have to build this ourselves (Xcode signing, App Store Connect, Play Console, a CI runner with macOS). Plan for it as unsolved.
- **Over-the-air updates [C]:** One has a built-in OTA client: it "delivers JavaScript and asset changes to native apps without app store submission", picks the newest compatible update before React Native starts, and "automatically rolls back if an update fails before first render". Updates are published by a CLI command and served from `<url>/<platform>/<runtimeVersion>/`, or via the self-hosted `hot-updater` (Supabase, Cloudflare R2, S3). `updateUrl` and `runtimeVersion` are set in `vite.config.ts` and baked into the binary. JS, styles and bundled assets can be updated; native dependencies and native files cannot; a native change needs a new `runtimeVersion` and a fresh TestFlight/Play binary. Source: https://onestack.dev/docs/guides-ota-updates . **[U]** pricing, code signing of updates, store-policy notes (the doc is silent). **[U]** whether Takeout itself has OTA wired up (nothing seen in its config).
- **Native modules [C]:** the One README says non-view modules use Nitro hybrid objects; `swift.d.ts` plus AGENTS.md ("Import `.swift` files as React components") shows Swift files can be imported directly.
- **Native features claimed [C]:** cameras, maps, notifications, haptics, secure storage; on iOS also purchases, background tasks, widgets and Live Activities (docs/intro.mdx). **[U]** push notification delivery (APNs/FCM) setup; the repo has a `takeout-notifications` package that I did not open. **[U]** phone-number OTP, Razorpay, or WhatsApp in native: none are in Takeout.

## 4. Runtime and toolchain

| Item | Takeout | Ours today | Verdict |
|---|---|---|---|
| Node | >=24.16 (CI 24.16.0) | 24.21.0 locally | [C] compatible |
| Bun | >=1.4.2 (CI 1.4.4), used as runner (`bun env.ts`, `bunx one`) | 1.3.14 locally | [C] we would need to upgrade Bun |
| Vite | 8.2.2 | `^8.1.5` | [C] compatible |
| React | 19.3.0 | `^19.2.7` | [C] minor bump |
| Better Auth | 1.6.30 | `^1.6.23` | [C] compatible |
| Drizzle | beta of drizzle-orm / drizzle-kit | `^0.45.1` (stable) | [C] differs, beta in template |
| Database | SQLite inside a Durable Object, via orez-lite | libSQL on Turso | [C] different, see item 7 |

- **Workers [C]:** `wrangler.jsonc` has `compatibility_date` 2026-04-28 and `nodejs_compat`, one Durable Object binding `ZERO_SQL_DO` (class `ZeroSqlDO`, migration v1 SQLite class), observability on. The deploy script `scripts/deploy-cloudflare.ts` adds the app route, sync service and R2 binding at build time. Build uses `NODE_OPTIONS=--import=orez-lite/cloudflare/node-wasm-loader one build` (the Rust sync engine is loaded as WebAssembly).
- **Conflicts with Workers as we use it [I]:** we use a libSQL client to Turso, `createServerFn`, UploadThing, PartyKit and a resvg-wasm OG route. None of those exist in Takeout's Worker. The Takeout app worker forwards requests to a second sync worker via service bindings. Nothing I saw is incompatible in principle, but all of it is replacement or extra work. **[U]** whether resvg-wasm works inside the One 2 worker bundle.
- **Dev environment [C]:** local dev runs `bun dev` on port 4200 with SQLite and Lime Sync (no Docker).

## 5. Licences and cost

- **[C]** Source: MIT (root LICENSE; `takeout-ui` package.json says MIT). README: "third-party dependencies maintaining their original licenses". `publishing.md`: no paid tier.
- **[C]** `takeout-ui` dependencies are all open source Tamagui packages, `react-native-reanimated`, `react-native-gesture-handler`, and `sf-symbols-typescript` (Apple SF Symbols type names only; **[I]** actually rendering SF Symbols is permitted only in Apple platform apps under Apple's terms, which I did not read).
- **[C]** One's licence file combines MIT, BSD-3 and MIT notices from upstream projects, flagged "Other" by GitHub. Not paid.
- **[U]** Fonts, icon sets and image/video assets inside Takeout's marketing site and `assets/` or `public/` folders. I did not open them. The demo phone video and demo photos in the repo (publishing.md mentions "bundled demo photos") should be removed rather than reused.
- **[I]** Our current UI uses `@hugeicons`, which I did not check for licensing; moving to Tamagui would drop or reuse it.
- **Cloudflare cost [C on prices, I on estimate].** Workers Paid has a $5 per month minimum. SQLite-backed Durable Objects, paid plan: 1 million requests a month included then $0.15 per million; 400,000 GB-s duration a month included then $12.50 per million GB-s; 25 billion rows read and 50 million rows written a month included then $0.001 and $1.00 per million; 5 GB-month storage then $0.20 per GB-month. Free plan: 100,000 requests a day, 100,000 rows written a day, 5 GB. Source: https://developers.cloudflare.com/durable-objects/platform/pricing/ . A concrete monthly figure for our size is **[U]**: it needs request volume and the duty cycle of a Durable Object kept awake by open sync connections, which I have no data on. **[I]** Because sync keeps WebSockets open, duration (GB-s) is the line to watch, and on the free plan the daily write limit would be hit early.

## 6. Cloudflare limits that matter

From https://developers.cloudflare.com/durable-objects/platform/limits/ and https://developers.cloudflare.com/workers/platform/limits/ (read 2026-10-27):

- **[C]** SQLite Durable Object: 10 GB storage per object; "a soft limit of 1,000 requests per second" per object; max row/string/BLOB size 2 MB; max 100 columns per table; account storage 5 GB on Free, unlimited on Paid; received WebSocket message cap 32 MiB.
- **[C]** Workers: 64 MiB uncompressed bundle on both plans; 128 MB memory per isolate; CPU time per request 10 ms on Free, up to 5 minutes (default 30 s) on Paid; subrequests 50 (Free) or 10,000 (Paid).
- **[C] Architecture consequence:** Takeout puts users, sessions, posts and comments in **one** SQLite Durable Object ("One SQLite Durable Object owns users, sessions, posts, and comments", docs/intro.mdx). That is one writer and one 10 GB / ~1,000 requests-per-second ceiling for the whole app. For our scale (providers in India, a few thousand people) the ceiling is probably not the issue **[I]**, but it is a hard design limit, it concentrates all availability and backup risk in one object, and any sharding is on us. The `orez-lite` README mentions namespace backups and exports; **[U]** restore procedures, point-in-time recovery, and how to migrate off.
- **[U]** The Worker bundle size with the Rust sync engine WASM added (our existing worker also holds resvg-wasm).

## 7. The sync model

- **How it works [C]:** Zero client and `on-zero` helpers (https://github.com/tamagui/takeout2/blob/main/data/post/queries.ts). Folder convention: each `data/<name>/` has `queries.ts` and `mutations.ts` (`data/` contains `appNotification, comment, notificationPreference, post, userPublic`, plus `generated/`, `server.ts`, `zero-client.tsx`, `zero-server.ts`). Schema is `database/schema.ts` and `database/relations.ts`; after edits you regenerate the Zero schema and Drizzle migrations.
- **Queries [C]:** fluent builder, e.g. `zql.post.where(permission).orderBy('createdAt','desc').limit(n).related('user', u => u.one())`. Pagination by `.limit()`/`.start()`.
- **Mutations [C]:** `mutations('post', permissions, { insert, update, delete }, { crud: false })`. Each op checks `ctx.can(permissions, id)`. Mutations are server-implemented; the server injects `userId` from the session and derives `commentCount` from aggregates. Optimistic updates happen on the client automatically (getting-started).
- **Permissions [C]:** read permissions are query filters (`serverWhere('post', (q, auth) => q.cmp('userId', auth?.id || ''))`); write permissions are checks inside mutators. Zero's docs: there is no dedicated permission system, "filter-based access control" using the context user id; failures give 401/403. Source: https://zero.rocicorp.dev/docs/auth . AGENTS.md rule: "All synced queries/permissions must stay below the `Zero` provider in `app/home/_layout.tsx`."
- **What ZQL supports [C]** (https://zero.rocicorp.dev/docs/zql): `where` with `= != < <= > >= LIKE ILIKE IN IS`, `and/or/not`, `whereExists`, nested `related()`, `orderBy`, `limit`, `start` cursor paging, `one()`, scalar subqueries.
- **What ZQL cannot do [C / read from the doc, no mention = not found]:** no aggregates or COUNT, no GROUP BY, no full-text search, no column projection ("ZQL queries always return the entire row"), no `orderBy`/`limit` inside a relationship through a junction table. Takeout works around aggregates by hand: `data/post/aggregates.ts` exists, and `commentCount` is "derived from aggregates" and stored on the row **[C]**. **[I]** Our analytics, admin cross-provider queries, search, slot availability and reports would each need a stored-aggregate or a separate server-side path (plain HTTP endpoint to the Durable Object), and data tables with server paging/filtering would be rewritten.
- **Zero's own stated scope [C]** (https://zero.rocicorp.dev/docs/when-to-use): "not local-first. It's a client-server system with an authoritative server"; no offline writes or extended offline periods; recommended under 100 GB. **[I]** For a phone app used in clinics with patchy networks, "no offline writes" matters: bookings made offline will not queue. The doc also says Zero supports "only TypeScript clients", which is fine for React Native but rules out a separate Swift/Kotlin client.
- **Booking write safety [U]:** whether Zero mutators can run the serialized write transaction our double-booking guard needs. A single Durable Object serialises requests to itself **[I]**, which is promising for correctness, but the `orez-lite` README says nested transactions are rejected. Needs a prototype in the data layer ticket.
- **[U]** Zero's own release status. The docs pages I read do not label it alpha or beta (so I do not claim either).

## Gaps for later tickets (not answered here)

- Auth: Takeout uses Better Auth email and password only. Phone-number plugin with MSG91 OTP is a web widget today; native flow is the auth ticket's job. **[C]** Takeout has a `takeout-better-auth` package I did not open.
- Realtime chat (PartyKit), file uploads (UploadThing), Razorpay, WhatsApp: no Takeout equivalent seen except R2 uploads and the `takeout-notifications` package (contents **[U]**).
- Public pages: `+ssg` suffix opts a route into static generation; interactive routes default to client-only SPA (AGENTS.md **[C]**). Whether SEO, OG images and dynamic profile pages work as server-rendered pages is for the SEO ticket.

## Risks, ranked by how much they could hurt this port

1. **The data layer is a different kind of system, and our hardest requirements sit in its gaps.** ZQL has no aggregates, group-by, full-text search or column projection; Zero has no offline writes; the app's data lives in one Durable Object. Our admin console, analytics, activity log reports, search and booking guard (serialized transactions, cross-Service "one person, one moment") would all be redesigned, not ported. This touches most of the 30 server-function files and the 64 routes. Severity: highest.
2. **A pre-1.0 sync engine from a single maintainer.** `orez-lite` 0.16.x, created Feb 2026, 61 stars, one npm maintainer, its parent repo described as "experimental", no published benchmarks, no named outside production users found, a reported write-coercion bug (#58, maybe stale), and an upstream product name still in flux. If it breaks we cannot easily fix a Rust-WASM engine, and bookings depend on it. Severity: very high.
3. **Native build, signing and release are undocumented and untested in CI.** The template's CI does no native build, the docs do not cover signing, and there is no EAS equivalent. We must build Xcode/Gradle CI, store accounts and OTA hosting ourselves, as one person, and iOS needs a Mac. Severity: high, because native apps are the whole reason for the port.
4. **Extreme version churn.** One 2.7 to 2.11 and Tamagui 3.0.13 to 3.1.5 in under two weeks, React Native 0.88 and React 19.3 in the middle, minor releases adding whole platforms. Template is clone-and-own with no upstream sync, so every bump is ours and breaking changes land during the migration. Severity: high for schedule.
5. **Bus factor and ownership.** One maintainer across One, orez, Takeout, and most of Tamagui's recent upgrades; the template was itself re-platformed (Supabase to Durable Objects, Expo to One) days before reading. Severity: medium-high.
6. **UI rewrite size.** About 4,237 `className` uses, shadcn-style primitives, TanStack Table v9, Tiptap and vaul drawers have no direct Tamagui/React Native equivalent; `takeout-ui` is 0.1.0 and thin; Android's Compose set is small. (UI cost is the subject of another ticket.) Severity: high on effort, low on uncertainty.
7. **Template security debt.** Demo login on by default (#57) and hardcoded demo credentials must be removed before any real use. Severity: medium, easy to fix.
8. **Single Durable Object ceiling and unknown cost.** 10 GB and about 1,000 requests per second for the whole app, no documented restore story, cost at our size unestimated. Probably fine at our scale **[I]**. Severity: medium.
9. **Toolchain friction.** Bun 1.4.2+ required (we have 1.3.14), Drizzle beta, React 19.3, patched Reanimated and keyboard-controller. Severity: low-medium, solvable in a day.
10. **Licences.** No paid parts found in what I read; fonts/icons/assets in the marketing site unchecked **[U]**. Severity: low.

## What I could not verify

- takeout.tamagui.dev rendered pages (read the repo copies instead).
- Whether any production app other than Takeout's own site runs One 2 native or Lime Sync.
- Upstream sync/update bot for adopters; whether the repo is marked as a GitHub template.
- OTA pricing/signing, native signing and CI, push notification setup, the `takeout-notifications` and `takeout-better-auth` package contents, fonts/icons/assets licences, a monthly Cloudflare cost for our size, and whether Zero mutators can host our booking transaction.
