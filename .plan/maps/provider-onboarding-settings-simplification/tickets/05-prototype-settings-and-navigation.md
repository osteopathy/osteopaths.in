---
type: prototype
blocked_by: [03, 04]
claimed_by:
---
# Prototype the Simplified Settings and Navigation

## Question

Tickets 03 and 04 decide structure in words: what is in the panel, what it is called, which destinations are tabs, what the dashboard is for. Whether that structure actually *feels* easier to find things in is a question about how it looks, and the cheapest way to answer it is to build a rough version and react to it.

Build a throwaway prototype of the regrouped settings panel and the navigation around it — the tab bar, the dashboard, and the way into the community chat group — as real screens in the existing provider-app shell, on mock data, not wired to anything. It should be enough to walk through three tasks on a phone-sized viewport:

1. **A new approved provider** looking for how to set their weekly hours.
2. **A working provider** wanting to reach the community chat group, which today has no link.
3. **A provider** looking for where to change their phone number or sign out.

For each, count taps from the tab bar and note where the prototype makes someone hesitate. If it is cheap, prototype two competing groupings from ticket 03's decision so the reaction is a comparison rather than a verdict on one design.

React to it with the user, and answer what it taught:

- Does the grouping hold up when a task is actually attempted, or does a name that read fine in a ticket confuse in context?
- Is any group too large or too small once it is on screen?
- Does the dashboard earn its place, or is it still a redundant extra tap?
- Anything the structural tickets missed.

The prototype is explicitly not the deliverable and is not merged.

## Done when

A runnable throwaway prototype exists, linked from this ticket as an asset, covering the settings panel, the tab bar, the dashboard and the community entry point. The three walk-through tasks have tap counts recorded. The reaction is written up with any changes to tickets 03 and 04's answers, made as amendments on those tickets rather than silently, and a stated verdict on whether the grouping is ready to hand off.

## Ruled out

Superseded on 2026-10-03. The direction moved from shortening the application form to replacing it with sign-up, and from per-Service hours, places and offerings to ones shared by the person. This question is answered, or no longer asked, by [Person and Service Profiles](../../person-and-service-profiles/map.md). Do not work it.
