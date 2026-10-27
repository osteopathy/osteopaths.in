---
type: grilling
blocked_by: [02, 03]
claimed_by:
---
# What the first native release contains

## Question

Decide the content of the first native release of the provider app: the screens (the four tabs today are Appointments, Clients, Inbox and Settings, and Settings holds many pages), which can be a web view at first and which must be truly native, what must work offline, which platform ships first or both together, and what it will deliberately not do yet.

Use the mapping and the native findings to keep this small enough for one person.

## Done when

A short list of screens in and out, with the reason for each, the offline expectations in one sentence each, and the platform order.

## Answer

**Decided 2026-10-27 with the user. The first release is the web version only, for osteopaths.in. The native iPhone and Android apps come after it.** This replaces the question's premise: nothing is submitted to either store in release 1.

- **Deployment order:** port `osteopaths-in` first (the single-service site, its own database and Durable Object). `wellbeing` (the multi-service site) follows later.
- **Platform order:** web (Takeout's One web build, which is the same codebase the native apps will use), then Android and iPhone from that codebase in a later release. Which native platform goes first is left open until release 1 is out.
- **Screens in:** all 25 provider app screens, including rich-text article editing. **Out: page content editing** (the page content settings screen). Article editing stays; on web it can keep Tiptap, so the hardest native unknown (a rich-text editor on a phone) does not block release 1.
- **Offline expectations (web release), one line each:** the app shows what it last loaded and blocks changes while there is no connection; a booking refused because the slot was taken tells the provider and removes the optimistic row (to be proved by the booking prototype ticket).
- **Publisher / legal entity:** the user is not sure whether a registered entity exists and will check with a lawyer. It does not gate a web release; it gates the native releases (Apple wants a legal entity for healthcare apps, Google wants an organization account for health apps). Carried as fog on the map.
- **Deliberately not in release 1:** store apps, push notifications, Face ID unlock, native sign-in changes, the public site, the admin console, wellbeing.

The tickets about native sign-in, payments and notifications and the store rules stay on the map as the second phase.
