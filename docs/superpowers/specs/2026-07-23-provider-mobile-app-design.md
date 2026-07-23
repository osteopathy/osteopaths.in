# Provider Mobile App Design

**Date:** 2026-07-23

## Goal

Create a mobile-first authenticated workspace for service providers at `/app`. It uses a persistent mobile bottom app bar, lets each provider select the three feature tabs most relevant to their work on the current device, and always keeps Profile & Settings available as the fourth, primary destination.

The interface must reuse the established onboarding conventions: TanStack file routes, `createServerFn` server functions, React Query, the repository's `Form` abstraction for structured editing, and existing shadcn-style UI primitives.

Every provider data operation follows the existing integration pattern: route components call a typed server function through `useServerFn`; React Query manages reads with `useQuery`, mutations with `useMutation`, and invalidates or refetches the affected query after a successful mutation. This gives the app consistent pending, error, and refreshed states without client-side database access.

## Scope

### Included

- `/app` shared authenticated provider shell and provider home.
- Nested routes for Clients, Offerings, Testimonials, Events, Articles, Availability, Inbox, Notifications, Public Details, and Settings.
- A responsive, accessible fixed mobile bottom bar.
- Local-only bottom-bar preferences stored in `localStorage`, scoped to the signed-in user.
- A Settings screen for selecting the three feature tabs, profile image, and public-facing profile details.
- Fully functional provider-owned Client CRUD, with archive and restore rather than destructive deletion.
- Clear, intentional entry and empty states for the remaining modules that do not yet have their own CRUD workflow.

### Excluded

- Persisting app-bar choices in the database or syncing between devices.
- Inbox transport, notification delivery, and complete CRUD workflows for non-client modules.
- Permanent client deletion.
- Unrelated authentication or migration architecture refactors.

## Route Architecture

A parent route at `/app` renders the app shell and outlet. Nested file routes provide bookmarkable URLs and browser navigation:

- `/app` - provider overview
- `/app/clients` - searchable client list and client create/edit/archive/restore UI
- `/app/offerings`
- `/app/testimonials`
- `/app/events`
- `/app/articles`
- `/app/availability`
- `/app/inbox`
- `/app/notifications`
- `/app/public-details`
- `/app/settings`

The shell is responsible only for access state, shared header, content padding, and app-bar navigation. Module routes own their data and visual state.

## Bottom App Bar

The app bar always exposes four destinations:

1. Three distinct configurable feature tabs.
2. A non-removable `Profile & Settings` tab, visually primary and positioned consistently.

Selectable feature tabs are `Clients`, `Offerings`, `Testimonials`, `Events`, `Articles`, `Availability`, `Inbox`, `Notifications`, and `Public Details`.

Defaults are Clients, Availability, and Offerings. A small typed preference utility validates and normalizes persisted values so malformed, duplicate, missing, or obsolete `localStorage` values safely fall back to defaults. Preferences use a key containing the authenticated user ID, avoiding cross-account leakage on shared devices.

The settings form shows all module options, prevents saving anything other than exactly three distinct choices, and explains that the choices apply only on this device.

## Clients CRUD

The existing `serviceProviderClientTable` is the source of truth. Every server function resolves the signed-in user and their service-provider record before reading or writing data. It never accepts a provider ID from the browser.

Client fields:

- Name, required
- Email, optional
- Phone, optional
- Status, active, archived, or blocked
- Internal notes, optional

The Clients list is provider-private, supports search and status filtering, and excludes archived records by default. Creation and editing use the existing `Form` pattern and shadcn primitives. Archive replaces deletion, preserves appointment/history relationships, and requires confirmation. Archived records can be filtered into the list and restored.

## Settings and Public Details

Settings remains the primary place for workspace configuration. It surfaces:

- App-bar tab preferences
- Provider profile photo
- Place name
- Support phone
- Support email
- Address, description, and existing public links

Public Details is a direct module destination for viewing or editing the fields that shape the provider’s public profile. Existing provider profile data remains the canonical source. The implementation will reuse the established upload and onboarding form patterns to manage the profile photo without coupling it to an onboarding application record.

## Visual and Interaction Direction

The workspace is designed for service providers working primarily on a phone: calm clinical utility, quiet slate surfaces, restrained teal emphasis, and a raised translucent app bar that feels native without copying a platform design. The app bar has at least 44 px touch targets, a distinct active state, safe-area-aware padding, and content bottom padding so no action is hidden behind it. It remains usable at desktop widths as a compact centered navigation surface.

Unimplemented modules use honest empty states that describe the upcoming capability and direct providers to the settings or related available screen rather than suggesting a non-functional workflow exists.

## Error Handling

- Signed-out visitors receive a clear sign-in state before provider data loads.
- Authenticated users without an onboarded provider profile receive a clear onboarding action.
- Client validation errors are returned as field errors through the shared `Form` server mutation pattern.
- Archive, restore, and form submission failures remain visible in context and do not falsely change local UI state.
- Invalid local preference data is normalized without crashing the app.

## Test and Verification Plan

- Unit tests for preference normalization: defaults, exactly three items, duplicates, unknown modules, and per-user storage keys.
- Server-side tests for client ownership, create, edit, archive, restore, and archived-list filtering.
- Route/UI tests for the four-slot bar and Settings selection limits.
- Build and existing test-suite verification.
- Browser inspection at a narrow mobile viewport to confirm the app bar remains visible, tap targets are usable, focus is visible, and content clears the fixed bar.

## Design Self-Review

- No placeholder requirements remain.
- The design deliberately distinguishes functional Client CRUD from honest non-CRUD module entry states.
- Local-only preference storage is explicit and does not imply device syncing.
- Client archiving preserves historical relationships and is not labelled as deletion.
- The same Settings/Profile destination is both fixed in navigation and the owner of tab-preference configuration.
