---
type: grilling
blocked_by: [03]
claimed_by:
---
# Decide How Providers Reach Everything

## Question

"Easier to access" is a navigation problem, and navigation here has three parts that each fail differently today: the five-tab bottom bar, the "Your workspace" dashboard, and the settings panel. Once ticket 03 has decided what the panel holds, this ticket decides everything else a provider can reach and how.

**The tab bar.** It has five fixed slots: Appointments, Clients, Inbox, Payments (only when online collection is on), Settings. Offerings and Availability, both used constantly by a working provider, are not on it and are reachable only through the settings list. Which five or fewer destinations earn a permanent tab? Does the conditional Payments tab stay, given that online payment collection is not switched on for providers yet and the user has decided unfinished items are hidden?

**The dashboard.** "Your workspace" renders the same five tiles as the bar, plus Payments even where the bar hides it. A screen that repeats the navigation bar adds a tap and no information. What is it *for*? Candidates: the home of the "finish your profile" checklist from ticket 07, a today's-appointments summary, a launcher for the features not on the bar, or nothing, with sign-in landing straight on Appointments. This decision and ticket 07's overlap, so settle the dashboard's job here and let 07 take what it needs.

**The community chat group.** Nothing in the app links to it, though it is a built, advertised feature. Where does it live, and who can see the entry point? The group is per Service and only for approved providers, so the entry point must not show for an applicant who is not yet in one. Decide whether it is a tab, a dashboard tile, a settings-adjacent link, or sits under the Inbox.

**The unused tab-customization code.** `DEFAULT_PROVIDER_APP_TABS` and `readProviderAppTabs` implement a "choose your own three tabs" scheme that no screen reads. Its module catalogue still feeds a select field in settings and a marketing page. Is the scheme dead and to be removed, or is user-chosen tabs a wanted feature that was never finished? State the fate of the code, and of the select field that still depends on it.

**Reaching things that are not features.** Where do Sign out, the feedback form, and the sponsorship page live once the panel is regrouped?

## Done when

The tab bar's slots are named, with the rule for the conditional ones. The dashboard has a stated job or is removed. The community chat group has an entry point and a visibility rule. The tab-customization code has a disposition: remove, finish, or leave, with the dependents named. Every feature a provider owns has exactly one primary way to reach it, listed in a table, so that "where do I find X" has a single answer.

## Ruled out

Superseded on 2026-10-03. The direction moved from shortening the application form to replacing it with sign-up, and from per-Service hours, places and offerings to ones shared by the person. This question is answered, or no longer asked, by [Person and Service Profiles](../../person-and-service-profiles/map.md). Do not work it.
