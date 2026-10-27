---
type: research
blocked_by: []
claimed_by:
---
# Our app, part by part, against Takeout's stack

## Question

Read this repository and produce a mapping from every part of our app to what Takeout has. Use [assets/00-grounding-facts.md](../assets/00-grounding-facts.md) for the starting numbers.

Cover at least: routing and the 64 route files; the 30 server-function files and how data reaches the screens (TanStack Query and server functions against Takeout's loaders and typed queries); the custom form library in `src/components/form`; data tables; the Tiptap rich text editor; charts; dialogs, sheets and drawers; icons; theming and dark mode; the Drizzle schema and Turso; better-auth with its phone number plugin; UploadThing; PartyKit realtime chat; Razorpay checkout; the MSG91 web widget; the OG image route and the planning pages; the admin console.

For each give: our implementation (files and libraries), the Takeout equivalent, and a verdict: **carries over** (logic can be reused as it is), **replaced** (a Takeout equivalent exists), **rebuilt** (no equivalent, must be written again), or **unknown**. Size the work: count screens by kind (list, form, detail, settings, chart), components by how widely they are reused, and how much of the 4,237 class uses sit in shared components versus one-off screens.

## Done when

A mapping table and a sizing summary in `assets/`, and a list of the unknowns that other tickets must settle. Every route under the Appointments, Clients, Inbox and Settings tabs is accounted for.

## Answer

Full mapping, sizing and unknowns: [assets/02-our-app-against-takeout.md](../assets/02-our-app-against-takeout.md).

- **Size:** 72,920 lines of TS and TSX (6,539 are tests), 65 route modules (30 under the provider app, all accounted for), 30 server-function files, 4,237 `className` hits. The provider app is 11,774 lines: about 3,800 lines of screen TSX in 38 files, about 4,100 lines of server code, 710 of tests. Roughly 25 real screens: 11 lists, 4 details, 8 forms and settings pages, 1 chart, 2 flows.
- **Class uses:** 41% (1,722) sit in shared components, 59% in routes and features; only 713 are provider screens. Provider scope is about 740 one-off plus about 750 shared uses, so styling is a rewrite, and about half of it is ported once through shared pieces.
- **Carries over:** Drizzle table definitions, server domain logic and tests (booking, clients, Razorpay ledger and webhook, MSG91 token check), form config and validation (about 2,000 lines), pure helpers, the four-tab structure.
- **Replaced:** routing, data fetching (TanStack Query to Zero), file upload (UploadThing to R2), icons, theme, dialogs and sheets, toasts, tab shell, tooling.
- **Rebuilt:** every screen's JSX and styling, form renderers (about 2,600 lines, 37 screens), date-range, time-slot, phone and image inputs, the one bar chart, the MSG91 OTP flow on native.
- **Not a provider-app problem:** the data table (admin only), Razorpay checkout script (public booking only), OG images and planning pages.
- **Top unknowns:** native rich-text article editing (Tiptap, one screen, no RN build); how booking's serialised transactions map onto Zero mutators; chat transport (PartyKit or Zero); phone OTP without the MSG91 web widget; routing for the shared `/$service` segment; moving data and existing uploads.
- Two settings routes (`/payments`, `/page-content`) exist but are not linked from Settings; release scope must decide on them.
