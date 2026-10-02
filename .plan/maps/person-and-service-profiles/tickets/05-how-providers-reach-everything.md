---
type: grilling
blocked_by: []
claimed_by:
---
# Decide How Providers Reach Everything

## Question

The settled design says what the settings pages are called and which scope each belongs to. It does not say how a provider *gets* to things. That was a finding on the earlier map that is still true: today the tab bar reaches little, the workspace dashboard repeats it, and a built, advertised feature has no link at all.

**What is true today**
- The tab bar has five slots: Appointments, Clients, Inbox, Payments (only when online collection is on), Settings. Most features sit behind the long settings list.
- The "Your workspace" dashboard repeats the same five tabs, and shows Payments even where the bar hides it.
- **The community chat group has no link anywhere.** It can only be reached by typing its address.
- An older "choose your own three tabs" scheme (`DEFAULT_PROVIDER_APP_TABS`, `readProviderAppTabs`) is read by no screen. Its module catalogue still fills a select field in settings and a marketing page.

**Decide**
- **The tab bar.** *Decided with the user: Appointments, Clients, Inbox and Settings; no Home tab and no Payments tab.* That leaves the home screen to settle (below). The original framing follows.
- **The tab bar, original framing.** Which destinations earn a permanent slot now that availability, places and offerings are shared and the Service sections sit under a Service switcher. Whether the conditional Payments tab stays, since online collection is hidden until it works.
- **The one workspace switcher.** The app already has a switcher (Services, pending profiles, joinable Services). The Shared locations plan extends it: the person's own spaces, one per Service profile, then Group workspaces, then ways to join. Do not add a second switcher. Decide where it lives and when it appears: with two or more spaces, as the offering tag picker does.
- **The dashboard.** What it is for now: it can host the profile % bar and approval status, a today's-appointments summary, or nothing. Decide its single job or remove it.
- **The community chat group's entry point.** *Decided with the user: inside the Inbox, hidden for a pending profile.* State how the Inbox presents it beside one-to-one conversations.
- **Where the leftovers go.** Sign out, the feedback form, Sponsor the platform, and System Settings, now that Account Settings holds phone, email and connected accounts.
- **The settings page's own shape.** Shared sections shown once, Service sections under the switcher, in what order, and what the page's heading and intro say.
- **The dead tab-customization code.** Remove it, or finish it. State what depends on it.

## Done when

The tab bar's slots are named, with the rule for any conditional one. The single workspace switcher's placement and visibility rule are stated, with room for Group workspaces later. The dashboard has one job or is removed. The community chat group has an entry point and a visibility rule that excludes pending profiles. Sign out, feedback, Sponsor and System Settings each have a stated home. The tab-customization code has a disposition. Every feature a provider owns has exactly one primary way to reach it, listed in a table, so "where do I find X" has one answer.

## Answer

Decided with the user on 2026-10-03.

- **Tab bar:** Appointments, Clients, Inbox, Settings. No Home and no Payments tab; Payments returns as a tab only when online collection works.
- **Workspace page:** removed. The % bar and approval status show at the top of Settings only.
- **Workspace switcher:** the existing one, at the top of Settings, shown only with two or more spaces. No second switcher; Group workspaces extend it later.
- **Community chat group:** inside the Inbox beside one-to-one conversations, hidden for a pending profile.
- **Leftovers:** Sign out, feedback and Sponsor the platform sit at the bottom of Account Settings. System Settings stays its own section.
- **Settings shape:** the approval bar and status first, then shared sections once, then Service sections under the switcher.
- **Dead tab-customization code** (`DEFAULT_PROVIDER_APP_TABS`, `readProviderAppTabs`): removed, along with the module-catalogue select in settings. The marketing page that reads the catalogue needs its own copy or a check before removal.
