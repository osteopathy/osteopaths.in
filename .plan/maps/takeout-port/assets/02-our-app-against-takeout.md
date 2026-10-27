# Our app, part by part, against Takeout's stack

Findings for ticket 02. Measured from this worktree (branch `claude/multi-service-ticket-06-acceptance`) and from `tamagui/takeout2` `main` on 2026-10-27. Vocabulary follows `CONTEXT.md`.

Verdicts: **carries over** (logic reusable as it is), **replaced** (Takeout has an equivalent; our call sites change), **rebuilt** (no equivalent; written again), **unknown** (another ticket must settle it).

## How I counted

All counts come from `find`, `grep -r` and `wc -l` run inside `src/` (and `party/`, `package.json`). Throwaway shell scripts lived in `/tmp`, not in the repo.

- Lines: `cat` of every `.ts`/`.tsx` under `src/` except `routeTree.gen.ts`, piped to `wc -l`. Result **72,920 lines** (288 TSX, 340 other TS files), of which **6,539** are test lines in **73** test files. The grounding file's "about 66,000" is lower because it was a different cut; use these numbers for sizing.
- "className uses": `grep -o className` over `*.tsx`. That is the word, as in the grounding file's **4,237**. Only **3,445** of those are real `className=` JSX attributes; the other ~790 are `className?: string` prop types, destructuring and `className,` pass-throughs. Both figures are given where it matters. I use the 4,237 figure for the split below so it ties to the grounding file.
- Route files: `find src/routes -type f` gives **66** files. One is a test (`-service-vs-username-routing.test.ts`), so **65 route modules** (the grounding file said 64; one was added since).
- Server functions: `grep -rl createServerFn` gives 33 files, 3 of them test files, so **30 server-function files** (matches grounding) holding **165** `createServerFn` occurrences outside tests, plus 70 `useServerFn` calls on the client.
- Shared versus one-off: a class use is "shared" if it sits in `src/components/**`, "one-off" if it sits in a `routes/` or `features/` file. "Reached from provider scope" means a `components/ui/<x>` file imported (by the `ui/<x>` path) from `features/provider-app`, `components/provider-app`, `components/form`, `components/editor`, `components/file`, `components/reui` or `routes/$service`.

Caveat: counting by import path misses re-exports and relative imports, but `components/ui` files have no relative imports of each other, so the counts of which `ui` files are used are sound.

## Versions side by side

| | Ours (`package.json`) | Takeout (`package.json` on main) |
|---|---|---|
| React | 19.2.7 | 19.3.0, React Native 0.88.0 |
| Router / framework | TanStack Start + Router (`latest`) | One 2.11.4 (file routes, `+ssg`, `_layout`, `.native.tsx` splits) |
| UI | Tailwind 4, shadcn-style primitives on `@base-ui/react` | Tamagui 3.1.5, `takeout-ui` package |
| Data | TanStack Query 5, server functions, Drizzle 0.45 on libSQL | Zero 1.9 via `on-zero` and `orez-lite`, Drizzle 1.0 beta on Durable Object SQLite |
| Auth | better-auth 1.6.23 (organization, phoneNumber plugins) | better-auth 1.6.30 (bearer, expo, emailOTP plugins) |
| Validation | zod 4 | valibot (in generated mutation validators) |
| TypeScript, Vite | 7.0.2, 8.1 | 7.0.2, 8.2 |

TypeScript, Vite, Drizzle (sqlite dialect), better-auth and Cloudflare are common ground. Everything else differs.

## Mapping table

### Platform layers

| Capability | Our implementation | Takeout equivalent | Verdict |
|---|---|---|---|
| Routing | TanStack Router file routes in `src/routes/` (65 modules; generated `src/routeTree.gen.ts`). First path segment is a dynamic `$service`, shared by the provider app and public username profiles (`src/routes/$service.tsx` is both layout and public profile; `/$service/articles` branches on whether the segment is a Service slug). Route guards in `beforeLoad`, data in `loader` with `preloadProviderQuery`. | One file routes under `app/`: `(tabs)/` groups, `_layout.tsx`, `[param].tsx`, `@sheet` slots, `+ssg`/`+api` suffixes, `.ios.tsx`/`.android.tsx`/`.native.tsx` platform splits. | **rebuilt**. All 30 provider route files are rewritten; the redirect and guard logic carries as ideas, not code. The dynamic-first-segment scheme and the public-versus-provider collision need a decision (see unknowns). |
| Server functions and domain logic | 30 files with `createServerFn` (`features/*/functions.ts`, `*.functions.ts`, `lib/service-registry.functions.ts`); the work is in 18 `*.server.ts` files (4,480 lines) plus `features/provider-app/*/server.ts` (3,454 lines) and 6,539 lines of tests. | `data/<model>/queries.ts` and `mutations.ts` (on-zero), plus `app/api/**/*+api.ts` endpoints for non-sync work. | Domain rules, SQL and validation in `*.server.ts` **carry over** as plain TypeScript. The `createServerFn` wrappers (~1,550 lines) are **replaced**. How each write reaches the database is **unknown** (data layer ticket). |
| Data fetching in screens | TanStack Query: 56 files import it (25 in provider scope), 47 `useQuery`/`useSuspenseQuery`, 30 `useMutation`, query keys and options centralised in `features/provider-app/query-options.ts` (254 lines), route loaders preload them. | Zero client: typed `zql` queries with `.related()`, optimistic mutations, live updates; loaders in One. | **replaced**. Every file that uses a query hook changes. Server-computed reads (analytics, available times, client search) have no obvious Zero shape: **unknown**. |
| Database schema | Drizzle sqlite-core, `src/db/schema/` (64 files, 77 `createTable(` calls), 32 migration files in `drizzle/`, libSQL client in `src/db/index.ts`. | Drizzle sqlite schema in `database/`, migrations generated by `drizzle-kit`, generated Zero schema in `data/generated`. | Table definitions **carry over** in shape. Driver, connection, migration history and Zero schema generation are **replaced**. Moving existing data off Turso is **unknown**. |
| Booking safety | Serialised write transactions: 43 `.transaction(` calls outside tests; `appointments/server.ts` and `osteopathy/public-booking.server.ts` rely on libSQL's `BEGIN IMMEDIATE`; cross-Service "one person, one moment" check in `osteopathy/person-busy.server.ts`. | One SQLite Durable Object that owns the data; server-side mutators with `ctx.tx` and `ctx.can`. | **unknown**. A single Durable Object serialises writes by construction, but nothing read here shows how a multi-statement check-then-insert maps onto an on-zero mutator. Data layer ticket. |
| Auth: sessions | better-auth 1.6.23 with `organization` (teams) and `tanstackStartCookies()` (`src/lib/auth.ts`, `src/lib/auth-client.ts`, `routes/api/auth/$.ts`). | better-auth with `bearer()` and `expo()` plugins for native tokens (`auth/server/authServer.ts`, `packages/takeout-better-auth`). | **replaced** for session transport (cookie plugin out, bearer and expo in). Organization plugin and our custom table and field names: **unknown** whether they run unchanged on Takeout's `authDb`. |
| Auth: phone number and OTP | `phoneNumber` plugin where `verifyOTP` calls MSG91's `verifyAccessToken` (`lib/server/msg91.ts`, in `lib/auth.ts`); the OTP is created and checked in the MSG91 **web widget** (`features/otp/use-msg91-widget.ts`, `msg91-widget.ts`, `msg91-init-status.tsx`), used by 4 screens: `routes/sign-in.tsx`, `phone-number-page.tsx`, `onboarding-phone-verification.tsx`, `public-booking-dialog.tsx`. | `emailOTP` plugin only; OTP screens at `app/auth/signup/otp.tsx` with a native `OtpInput`. No phone or SMS provider. | Server verification **carries over**. The widget is DOM script and cannot run in React Native: **rebuilt** on native. Whether MSG91 offers a REST send and verify path for apps: **unknown** (auth ticket). |
| File upload | UploadThing: `uploadthing.server.ts`, `routes/api/uploadthing/index.ts`, `components/file/UploadThingUpload.tsx` (499 lines), wired into the form library as an `uploadthing` field type used in 11 places across 5 form files. | `POST /api/file/upload` writes to R2 (binding or S3-compatible `s3mini`), client helper `interface/upload/uploadFile.ts`. | **replaced**. Existing files already stored as UploadThing URLs stay valid; migrating them is optional and **unknown**. Native image picking and cropping (`react-easy-crop`, 1 file) are **rebuilt**. |
| Realtime chat | PartyKit: `party/conversation.ts`, `party/service-community.ts`, `partykit.json` (domain `party.osteopaths.in`); clients in `features/inbox/partykit.ts`, `features/service-community/partykit.ts` using `partysocket`; hooks `provider-app/inbox/use-inbox.ts` (217 lines) and `community/use-community.ts` (157), HTTP routes under `routes/api/inbox/*` and `routes/api/service-community/*` (6 files). | Zero live queries can carry messages as synced rows; no chat component or socket layer. | **unknown**. Either keep PartyKit (`partysocket` is a plain WebSocket client) or model messages as Zero tables. Both are plausible; decision belongs to the data layer ticket. |
| Razorpay | Provider side is server-only: `features/provider-app/payments/razorpay-connection.*`, webhook `routes/api/payments/razorpay/webhook.ts`, receipts route, ledger in `features/payments/razorpay-route.server.ts`. The browser **checkout script** (`checkout.razorpay.com`) is loaded only in the public booking flow (`osteopathy/public-booking-payment.ts`, `public-booking-dialog.tsx`), not in the provider app. | `react-native-purchases` (store purchases) only. No Razorpay. | Server code **carries over**. The provider app needs no checkout, so nothing is rebuilt for this scope. Client checkout belongs to the patient app: **unknown**, later. `/$service/sponsorship` is only an external donation link (`VITE_SPONSORSHIP_DONATION_URL`). |
| Push and in-app notifications | Not in the app yet (planned system in `/notifications-plan`). | `takeout-notifications` (push registration and routing) and `data/appNotification`. | **unknown** for fit with the WhatsApp and email plan; notifications ticket. |
| OG image route | `routes/api/og/home.tsx`, `routes/api/og/$username.tsx`, `features/platform/og-image/`, `@resvg/resvg-wasm`. Public site, not provider app. | None. | Out of provider scope. **carries over** only if the public site stays on the current stack. |
| Planning pages | `/launch-plan`, `/launch-risks`, `/notifications-plan`, `/proposition`, `/providers`, `/brand`: `features/platform/*` is 13 TSX files, 3,404 lines, 588 class uses. | One supports `+ssg` pages; no equivalent content. | **unknown** (map says undecided); would be **rebuilt** if moved. Not part of the provider app. |
| Admin console | 4 routes (`admin.tsx`, `admin/users.tsx`, `admin/services/index.tsx`, `admin/services/$serviceId.tsx`); `features/admin`: 11 TSX files, 2,256 lines, 273 class uses; 14 transactions in `admin/services/server.ts`; it is the only user of the data table component. | None. | **unknown**; later map. |
| Testing | Vitest + Testing Library + jsdom: 73 test files, 6,539 lines (15 files in `features/provider-app`). | No test runner visible in `package.json`. | Pure-logic tests **carry over**; component tests (`*.test.tsx`) are tied to the DOM stack. Native test approach **unknown**. |
| Tooling | Node, npm (`package-lock.json`), Vite 8 with `@cloudflare/vite-plugin`, wrangler. | Bun and Node 24.16, `one dev/build`, GitHub Actions to Cloudflare. | **replaced**. |

### UI layers

| Capability | Our implementation | Takeout equivalent | Verdict |
|---|---|---|---|
| Styling | Tailwind 4 classes: 4,237 `className` hits (3,445 as attributes), `cn()` 423 calls, `class-variance-authority` in 19 files, tokens in `src/styles.css`. | Tamagui props and tokens (`bg="background"`, `color-1` to `color-12`, `accent-background`, `$` sizes). | **rebuilt**. Class strings do not translate mechanically; every one-off is rewritten against Tamagui tokens. |
| UI primitives | `components/ui`: 61 files, 7,942 lines, 1,025 class uses on `@base-ui/react` (42 files import it). 30 of the 61 are reached from provider scope (510 class uses); 27 have no importer at all. | `takeout-ui`: Button, Dialog (+ confirm), Sheet and RouteSheet, Popover, Tooltip, Toast, Menu, Select, Form, DateField, Input, TextArea, LabeledField, Tabs/MobileTabBar, lists (VirtualList, SwipeableRow), Image, GlassView. Starter `interface/` has Button, Pressable, RecordList, EmptyState, PageContainer, ListItem, Sparkline. | **replaced** for button, input, textarea, select, dialog, alert-dialog, sheet/drawer, popover, tooltip, toast, menu, avatar, empty. **rebuilt** for the rest used in provider scope: badge, card, checkbox, radio group, slider, switch, progress, skeleton, input-group, combobox, calendar, native-select. Tamagui itself ships many of these; I did not verify each. |
| Custom form library | `components/form`: 4,651 non-test lines in 22 files. Logic (field config, conditions, validator, default values, schema, server-mutation hook, resolvable fields): 2,049 lines, built on `@tanstack/form-core`. Renderers (`field.tsx`, `type.tsx` 971, `fieldlist.tsx`, `fieldset.tsx`, `stepper.tsx` 486, overlay): 2,602 lines. Field types are declared as data in 12 `form.ts` config files; 37 provider-scope files use it. | `takeout-ui/forms`: `Form`, `LabeledField`, `Input`, `TextArea`, `DateField`, `Select` with iOS SwiftUI legs; sheet-based forms via `SheetScreen`. No schema-driven form engine, no field list, no stepper. | Config and validation logic **carries over** (about 2,000 lines, if TanStack Form core stays). Renderers are **rebuilt** (about 2,600 lines) on `takeout-ui` primitives. Whether the declarative field records stay the contract: **unknown**. |
| Data tables | `components/data-table`: 10 files, 3,358 lines, 167 class uses, TanStack Table v9 (12 files), URL state with `nuqs` (4 files). **Only one consumer: `features/admin/users/index.tsx`.** The provider app uses none. | None. Lists are `RecordList`/`VirtualList`. | Not needed for the provider app. For admin later: **rebuilt**. |
| Rich text editor | Tiptap: `components/editor` is 105 files, 9,110 lines, 253 class uses, 28 files import `@tiptap`. **One production consumer: `features/provider-app/articles/detail-page.tsx`** (plus `routes/examples/index.tsx`). Articles store `content` with `contentType` of markdown, html or json. | None. `markdown-to-jsx` and `takeout-mdx` render markdown only. | **unknown**, biggest single risk. Tiptap and ProseMirror are DOM-based and have no React Native build. Options (keep on web, DOM view, markdown textarea) belong to the UI ticket. |
| Charts | `recharts` (2 files): `components/ui/chart.tsx` (shadcn wrapper) and **one bar chart** in `provider-app/analytics/index.tsx`. | `react-native-svg`; only a `Sparkline`, and `skills/screen-authoring.md` gives ring and meter recipes. | **rebuilt** (one bar chart plus metric tiles). Small. |
| Dialogs, sheets, drawers | `ui/dialog`, `ui/alert-dialog` (17 feature files import them), `vaul` only inside `components/form/responsive-form-overlay.tsx` (used by 13 files: dialog on desktop, drawer on mobile), `ui/sheet` (admin only). | `Dialog` + confirm queue, `Sheet`, route sheets (`@sheet` slot, iOS form sheet, Android M3 full-screen dialog), `SheetScreen`. | **replaced**. The responsive-overlay pattern becomes route sheets; each of the 13 use sites is rewritten. |
| Toasts | `sonner` (1 file) + `ui/toast` (25 importers). | `takeout-ui` Toast over `tamagui/toast`, native Burnt toasts. | **replaced**. |
| Icons | `@hugeicons/react` + `core-free-icons` (60 files import the react package; 11 icons in `navigation.ts`). | lucide wrappers in `interface/icons/lucide`, Phosphor, SF Symbols and Material Symbols for tabs. | **replaced**; each icon renamed. Whether hugeicons has an RN build: **unknown**, but not needed. |
| Theming and dark mode | CSS variables, `next-themes` (1 file), `ThemeToggle`, `/$service/appearance` page (26 lines). | Tamagui themes in `tamagui/tamagui.config.ts`, `useIsDark`, system scheme. | **replaced**; brand tokens are **rebuilt** in Tamagui config. |
| Date, phone, OTP inputs | `react-day-picker` (3 files), `react-phone-number-input` (6 files, `reui/phone-input.tsx`), `input-otp` (1 file), custom date-range and time-slot fields in `form/config.ts`. | `DateField` (native picker on iOS), `OtpInput`. No phone input, no range or time-slot picker. | OTP **replaced**; date-range and time-slot pickers (availability, analytics filter) and phone input **rebuilt**. |
| Unused in provider scope | `cmdk`, `motion` (2 files, presentation page and data-table), `nuqs`, `react-resizable-panels`, `embla-carousel-react`, `@floating-ui/react`, hotkeys, `react-easy-crop` (upload field). | n/a | Drop; not ported. |
| Shell and navigation | `ProviderAppShell`, `BottomAppBar`, `ServiceSwitcher` (`components/provider-app`, 215 lines): max-width web column with a fixed bottom bar; four tabs in `features/provider-app/navigation.ts`; a Settings hub of link rows. | `(tabs)/_layout.native.tsx` driven by `features/app/tabs.ts`, native tab bars (SF Symbols or Material), `MobileTabBar` on web, `RecordList`/`NavigationRow` for settings. | **replaced**; the four-tab structure and Settings grouping carry over as a design. |
| Rendering and SEO of public pages | Server rendering with `head()` meta, JSON-LD, canonical links in `routes/$service.tsx`, `articles.tsx`, sitemap and robots routes. | `+ssg` pages and loaders. | Public site is out of this scope: **unknown** (map's "public site and SEO"). |

## Provider app routes, every one accounted for

All paths are under `/$service/` (`src/routes/$service/`). Page code lives in `src/features/provider-app/**` unless noted. "Kind" is how I would size the native screen.

| Tab / group | Route file | Page | Kind | Notes |
|---|---|---|---|---|
| Appointments | `appointments.tsx` | `appointments/index.tsx` (170 lines) + `editor.tsx` | list + edit form | Form, overlay, date handling; booking rules in `appointments/server.ts` (705 lines). |
| Appointments | `dashboard.tsx` | redirect | redirect | Legacy link to Appointments. Drop. |
| Clients | `clients.tsx` | layout + preload | layout | Disappears into One `_layout`. |
| Clients | `clients/index.tsx` | `clients/index.tsx` (163) + `editor.tsx`, `new-page.tsx` | list + add/edit form | `clients/server.ts` is 1,026 lines (merge, search). |
| Clients | `clients/$clientId.tsx` | `clients/detail-page.tsx` (295, 87 class uses) | detail | Largest provider screen. |
| Inbox | `inbox/route.tsx` | layout + preload | layout | |
| Inbox | `inbox/index.tsx` | `inbox/index.tsx` (149) | list | Realtime. |
| Inbox | `inbox/$conversationId.tsx` | same module | detail (thread) | Realtime, composer. |
| Inbox (linked from) | `community.tsx` | `community/index.tsx` (120) | detail (thread) | Service community room, realtime. |
| Settings | `settings.tsx` | `profile-settings/index.tsx` (112) | settings hub | Link rows, Service switcher, feedback, sign out. |
| Settings, General | `public-details.tsx` | `profile-settings/public-details-page.tsx` | form | Uses the 729-line `profile-settings/form.ts` config. |
| Settings, General | `location.tsx` | `profile-settings/location-page.tsx` + `locations/index.tsx` (255) | list + form | |
| Settings, General | `availability.tsx` | `profile-settings/availability-page.tsx` | form | Weekly hours and date windows; custom time-slot field. |
| Settings, Practice | `offerings.tsx` | `offerings/index.tsx` (205) | list + form | |
| Settings, Practice | `appointment-booking.tsx` | `profile-settings/appointment-booking-page.tsx` | settings form | |
| Settings, Content | `articles.tsx` | layout | layout | Also serves the public article list when the segment is a username. |
| Settings, Content | `articles/index.tsx` | `articles/index.tsx` (56) | list | |
| Settings, Content | `articles/$articleId.tsx` | `articles/detail-page.tsx` (162) | detail with rich text | Only Tiptap consumer. |
| Settings, Content | `events.tsx` | `events/index.tsx` (77) | list + form | |
| Settings, Content | `testimonials.tsx` | `content/testimonials-page.tsx` | list + form | |
| Settings, Content | `credentials.tsx` | `profile-settings/credentials-page.tsx` | list + form with uploads | |
| Settings, Insights | `analytics.tsx` | `analytics/index.tsx` (82) | chart | The only chart. |
| Settings, Insights | `notifications.tsx` | `activity-log/page.tsx` (52) | list | Activity log. |
| Settings, System | `phone-number.tsx` | `profile-settings/phone-number-page.tsx` | form with OTP | MSG91 widget. |
| Settings, System | `appearance.tsx` | `system-settings/appearance.tsx` | settings | Theme choice. |
| Settings | `sponsorship.tsx` | `sponsorship/index.tsx` | static page | External donation link. |
| Reachable by URL only | `payments.tsx` | `payments/index.tsx` and `razorpay-connection.tsx` | list + form | Not linked from the Settings hub, though in its route type list. Decide if it ships. |
| Reachable by URL only | `page-content.tsx` | `page-content/index.tsx` (123) | form | Not linked from the hub either. |
| Outside the tabs | `onboarding.tsx` | `routes/$service/onboarding.tsx` (536 lines) + `osteopathy/onboarding.*` | multi-step flow | Stepper form with phone verification and uploads. |
| Outside the tabs | `onboarding-status.tsx` | route file (112 lines) | status | |
| Shared with public site | `$service.tsx`, `about.tsx`, `presentation.tsx` | public profile, Service about page, Kaal Gyan deck | public | Out of provider scope. |

Not routed: `features/provider-app/coupons/` (105-line page, 229-line server file) has no route and is only referenced from payments.

Provider-app route files: **30**. Kinds: **11 lists** (appointments, clients, inbox, offerings, events, articles, testimonials, credentials, location, payments, activity log), **4 details** (client, conversation, community room, article with editor), **8 forms and settings pages** (settings hub, public details, availability, appointment booking, page content, phone number, appearance, sponsorship), **1 chart** (analytics), **2 flows** (onboarding, onboarding status), **4 layouts and redirects**. Also entered by providers: `sign-in.tsx` (form with MSG91 OTP).

## Sizing summary

### Screens and logic, provider scope

- 30 route files, about 25 real screens once layouts and the redirect fold away. Plus sign-in.
- `src/features/provider-app` and `src/components/provider-app`: **11,774 lines**: 3,454 in `server.ts` files, 650 in function wrappers, 710 in tests, and **about 3,800 lines of TSX in 38 screen files** (the part that is rewritten).
- Server code (about 4,100 lines of `server.ts` and function wrappers) is about the same size as the screen code and is the most reusable part.
- Screen files that use the form library: 37. That is the real size of the form-library port.
- About a dozen of the provider TSX files are small (under 60 lines); the heavy ones are client detail (295), locations (255), offerings (205), clients list (163 plus editor 191), appointments (170 plus editor 165).

### Components by reuse

- Button is imported by 61 files, Toast 25, Badge 17, Alert dialog 13, Input 10, Label 9, Select 7, Textarea 7. Past the top eight, each primitive has 1 to 4 importers, so shared UI is concentrated in the form library, which pulls in most of the 30 reached primitives itself.
- Form library: 37 provider-scope consumers (47 in all of `src`). `ResponsiveFormOverlay`: 13 consumers. Both are the high-leverage shared pieces; port them once and 40-odd screens follow.
- Special libraries with one consumer each: Tiptap (1 screen), data table (1 admin screen), recharts (1 screen), cropper (1), cmdk (0 in provider scope).

### Where the 4,237 class uses sit

| Where | Class uses | Share | Fate |
|---|---:|---:|---|
| `components/ui` (61 primitives) | 1,025 | 24% | Replaced by `takeout-ui`/Tamagui; 510 of these sit in 30 primitives the provider scope reaches. |
| `components/editor` (Tiptap, 105 files) | 253 | 6% | One screen uses it; unknown. |
| `components/data-table` | 167 | 4% | Admin only; not in provider scope. |
| `components/form` | 138 | 3% | Rebuilt renderers. |
| `components/file`, `reui`, `provider-app`, header, footer, logo | 139 | 3% | Small shared set; rebuilt. |
| **Shared components, subtotal** | **1,722** | **41%** | |
| `features/provider-app` (provider screens) | 713 | 17% | Rewritten with the screens. |
| `features/platform` (planning, legal, about) | 588 | 14% | Not provider app. |
| `features/osteopathy` (public profile, onboarding, booking) | 371 | 9% | Public site and onboarding. |
| `features/services` (hub, directory, Service pages) | 300 | 7% | Public. |
| `features/admin` | 273 | 6% | Admin. |
| `routes/` (all) | 256 | 6% | 216 under `$service` (mostly `about`, `onboarding`, public profile; the provider tab routes are 5-to-15-line shells). |
| Other (`features/otp` etc.) | 14 | under 1% | |
| **Screens and routes, subtotal** | **2,515** | **59%** | |

Provider-app scope only: about **738 one-off class uses** (713 in screens + 25 in the shell), against roughly **750 shared** (510 in the 30 reached primitives, 138 form library, 59 uploader, 19 phone input, 25 shell). Editor (253) is extra if the article editor is ported. Hand-rewriting about 1,500 class uses against Tamagui tokens is the true styling bill for the provider app, and about half of it is behind shared components that are ported once.

### What this means

- **Carries over, nearly as it is:** Drizzle table definitions; all server domain logic and its tests (booking, client merge, offerings, locations, analytics queries, Activity log builder, Razorpay ledger and webhook, MSG91 token verification); form config and validation logic (about 2,000 lines); pure helpers (`format-in-zone`, `available-times`, `appointment-time`, `availability-form`); the four-tab information architecture and Settings grouping; CONTEXT vocabulary.
- **Replaced by Takeout equivalents:** routing, layouts, loaders; session transport; data fetching; file upload; icons; theme; dialogs, sheets, toasts, menus, selects; tab bar and shell; tooling.
- **Rebuilt:** every screen's JSX and styling; form renderers; date-range, time-slot, phone and cropper inputs; the bar chart; the MSG91 OTP flow on native; reconciling `$service` routing.
- **Unknown, biggest:** rich-text article editing; the write path for booking transactions; realtime chat; phone OTP on native.

## Unknowns that other tickets must settle

1. **Rich text.** Can articles be authored natively? Tiptap has no React Native build. Options: keep article authoring on web, embed a DOM view, or author markdown. Existing articles are stored as markdown, html or json. UI ticket.
2. **Booking atomicity in Zero.** How the check-then-insert booking transaction, the cross-Service busy check and 43 other transactions map onto on-zero mutators and Durable Object SQLite. Data layer ticket.
3. **Which reads become Zero queries and which stay server calls.** Analytics aggregates, available times, client search and merge, signed receipts. Data layer ticket.
4. **Chat transport.** Keep PartyKit or model messages as Zero rows; unread counts and history paging. Data layer ticket.
5. **Phone OTP on native.** The MSG91 widget is DOM. Does MSG91 allow a REST OTP flow for apps, and can better-auth's `phoneNumber` plugin run next to Takeout's `emailOTP`, `bearer` and `expo`? Auth ticket.
6. **Organization plugin and our table names** on Takeout's auth database, and the person and Service provider profile model (one person, one profile per Service). Data layer and auth tickets.
7. **Existing data and files.** Moving the `wellbeing` and `osteopaths-in` databases from Turso to Durable Object SQLite (or keeping Turso), and UploadThing URLs already stored. Switch-over ticket.
8. **Routing shape.** `/$service/...` is one dynamic first segment shared by the provider app and public username profiles. How this maps to One routes, native deep links and the web cutover. Routing and public-site tickets.
9. **Forms.** Keep the declarative field-record contract with a Tamagui renderer, or move screens to `takeout-ui` Form components. Affects 37 screens. UI ticket.
10. **Native-only inputs.** Date range, time-slot, phone number, image pick and crop, camera. None exist in `takeout-ui`.
11. **Settings pages without links.** Whether `/payments` (provider Razorpay connection and payment list) and `/page-content` ship in the first native release. Release scope ticket.
12. **Testing on native.** The 73 Vitest files (about 6,500 lines): pure logic tests carry, component tests do not. No test runner appears in Takeout's `package.json`. Testing ticket.
13. **Zod versus valibot**, and Drizzle 0.45 versus the 1.0 beta Takeout pins. Small, but affects shared schema code.
14. **Takeout's Tamagui maturity.** `tamagui` is pinned at 3.1.5 with `@react-navigation/*` alpha builds, and the starter's own docs call native builds manual. Stack-maturity ticket.
15. **Push, analytics, crash reporting, accessibility, languages.** Takeout ships `takeout-notifications`, analytics hooks and in-app feedback; fit not assessed here.

## Sources

- This repository: `package.json`, `src/**`, `party/`, `partykit.json`, `wrangler.jsonc`, `CONTEXT.md`.
- Takeout: https://github.com/tamagui/takeout2 (`package.json`, `auth/server/authServer.ts`, `app/api/file/upload+api.ts`, `app/auth/signup/otp.tsx`, `data/post/queries.ts`, `data/post/mutations.ts`, `data/zero-server.ts`, `features/app/tabs.ts`, `app/home/(tabs)/_layout.native.tsx`, `interface/**`, `packages/takeout-ui/src/**`, `packages/takeout-notifications/README.md`, `packages/takeout-native/README.md`, `skills/screen-authoring.md`), read 2026-10-27.
