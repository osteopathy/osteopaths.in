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
