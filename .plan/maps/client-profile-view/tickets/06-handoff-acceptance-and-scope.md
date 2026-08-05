---
type: grilling
blocked_by: [03, 04, 05]
claimed_by:
---
# Handoff acceptance and scope
## Question

What end-to-end acceptance contract proves the shared Client profile effort is ready for implementation, covering entry points, linked and unlinked Appointments, four appointment views, create/link, merge, edit overlay reuse, authorization, responsive behavior, and explicit out-of-scope boundaries?

## Done when

A concise scenario-based acceptance matrix and implementation handoff checklist exists, with no unresolved decisions remaining on the route to the destination.

## Answer

## Acceptance matrix

| Scenario | Acceptance contract |
| --- | --- |
| Open from Clients | `View` pushes `/osteopathy/clients/$clientId`; `Edit` opens the shared `ResponsiveFormOverlay`. Browser Back returns to the list with its context intact. |
| Open from an Appointment | A linked appointment shows `View client` and uses the same profile route. An unlinked appointment shows `Add client`; it opens create mode with the appointment snapshot prefilled and does not create a placeholder profile. |
| Read the profile | The profile is read-only for Client details and linked appointment summaries. Appointment lifecycle changes remain on Appointments. Details and appointments load through independent provider-authorized queries. |
| Change appointment view | `Upcoming`, `Past`, `Cancelled`, and `All` are separate keyed queries with bounded cursor pagination, correct date/lifecycle rules, independent loading/error/empty states, and a reset cursor when the view changes. |
| Add or attach a Client | The provider may explicitly attach a reviewed existing Client or explicitly continue creating one. Strong duplicate signals require Attach or changed contact data; no automatic attach, overwrite, merge, or cross-provider search is allowed. Create-and-link is atomic; attach changes only the appointment link. |
| Edit from either surface | Both list and profile use the controlled, titled `ResponsiveFormOverlay` and existing `ClientEditor`, keyed by record identity. Save awaits invalidation then closes in place; cancel, Escape, validation errors, and server errors preserve the draft. |
| Merge profiles | `More actions → Merge client` opens target selection and side-by-side conflict review. Every conflict, linked-User transfer, and canonical-target choice is explicit; the transaction reassigns appointments, preserves snapshots/history, archives (never deletes) the source, records immutable audit history, and navigates to the target. |
| Authorize every operation | Every read, preview, create/link, edit, archive/restore, and merge server function calls `requireOsteopathyProvider` first and scopes records to that provider. Foreign or missing records return non-revealing not-found behavior; no team-member/admin or cross-provider access is implied. |
| Responsive and accessible states | Desktop uses Dialog and mobile uses Drawer. Required title/description, focus trap/restoration, Escape dismissal, keyboard submission, labelled controls, `role="alert"` errors, live saving/updating status, 44px targets, scrollable Drawer content, safe-area padding, and reachable actions are preserved. |
| Refresh after writes | Await invalidation for the affected Client profile, all Clients list filters/pages, provider-wide appointments, and each affected Client-appointments prefix/view/cursor. A committed write is not claimed rolled back when refetch fails; show retry/refresh feedback with returned ids. |

## Implementation handoff checklist

- [ ] Keep route files registration-only; put profile, list, appointment, create/link, edit, and merge workflows in feature vertical slices.
- [ ] Implement separate `getClientProfile` and `listClientAppointments({ clientId, view, limit, cursor })` contracts and query keys; expose only profile-safe fields and appointment summaries.
- [ ] Preserve the existing Clients/Appointments information architecture and normal push navigation; provide the specified labels and success/error copy.
- [ ] Reuse `ResponsiveFormOverlay` and `ClientEditor`; use controlled `open`/`onOpenChange`, record-identity keys, `useFormServerMutation` for form writes, and no optimistic profile/list/appointment updates.
- [ ] Implement provider-scoped advisory duplicate review and explicit Attach/Create decisions; enforce ownership, null-link preconditions, normalization, uniqueness, and create-plus-link transactionality on the server.
- [ ] Implement merge preview/commit with provider-owned eligible targets, explicit scalar/structured-field and linked-User decisions, stale-preview checks, idempotency, appointment reassignment without snapshot mutation, source archival, and immutable audit history.
- [ ] Put authentication/ownership/normalization/persistence in authenticated `server.ts`; keep `functions.ts` as the `createServerFn` transport adapter.
- [ ] Add independent loading, background refresh, retry, empty, mutation-pending, and mutation-error states without hiding a successfully loaded sibling section.
- [ ] Verify cache invalidation and post-success navigation for create/link, edit/status, archive/restore, and merge, including source and target appointment prefixes.
- [ ] Do not expand scope to appointment lifecycle editing in the profile, global User or cross-provider identity management, IA redesign, destructive delete/automatic merge/undo, or implementation migrations/tests/deployment beyond the downstream delivery work.
