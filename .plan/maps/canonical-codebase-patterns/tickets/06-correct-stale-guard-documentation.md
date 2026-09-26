---
type: task
blocked_by: [04]
claimed_by:
---
# Correct the Stale Provider-Guard Documentation

## Question

Nothing here is a decision — this is the manual correction that ticket 04's naming answer unblocks, and it is the only ticket on this map permitted to change a file outside `.plan/`.

`docs/styleguide.md` is factually wrong about the provider guard in ways that make an agent following it write code that does not compile:

- It documents the signature as `requireOsteopathyProvider(headers)` at lines **476**, **503**, **536** and **625**. The real signature is `requireOsteopathyProvider(headers, serviceSlug)` (`src/features/provider-app/provider-access.server.ts:11-14`), and it is called with a service slug at roughly 70 sites.
- Line **553** quotes the thrown message as `"Osteopathy service is not configured."`. The code throws `"This service is not configured."` (`provider-access.server.ts:30`). The styleguide explicitly tells the reader those strings "reach the user, so treat them as copy", which makes a wrong quotation worse than an absent one.

The correction must also carry whatever ticket 04 decided about the guard's osteopathy-era name and the `provider-access.server.ts` filename. If 04 renamed it, this ticket updates the documentation to the new name and records that the rename itself is the implementation map's work, not this one's — this ticket changes documentation only and must not touch `src/`.

While in the file, check the same entry for any other drift against the current signature, and check the `createServerFn` transport seam entry, which asserts "every exported `server.ts` function takes `headers: Headers` as its first argument and calls `requireOsteopathyProvider(headers)` at the top" — a sentence with the same two defects plus an "every" that ticket 04's guard family may have falsified.

The survey also noted that the `useFormServerMutation` entry's own example invents a raw query key (`["provider-app", "clients"]`) that does not match the real `providerAppQueryKeys` factory. That is ticket 07's decision to make, so record it as a follow-up rather than fixing it here.

## Done when

Every occurrence of the wrong signature and the wrong error-message quotation in `docs/styleguide.md` is corrected, consistent with ticket 04's naming answer. The transport-seam entry's "every ... calls `requireOsteopathyProvider(headers)`" claim is corrected or qualified. No file under `src/` is modified. The query-key example mismatch is recorded as a follow-up for ticket 07. The change lands as its own commit so it is separable from the map.
