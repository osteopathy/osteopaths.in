---
type: prototype
blocked_by: [05]
claimed_by:
---
# Prove booking, rollback and the data loader on Takeout's database

## Question

The data-layer decision rests on three things the research could only infer. In a throwaway Takeout clone, prove: (1) a mutator runs our booking check (provider overlap plus the same person across Services) atomically, and two concurrent bookings cannot both succeed; (2) a refused booking drops the optimistic row on the client and the app can show "slot taken" from the error code; (3) a loader can import a sample of the Turso data through `tx.mutate` so a connected client sees it, and what a nightly export and a point-in-time restore look like.

## Done when

The answer says, for each of the three, whether it worked, how, how long it took, and what to do if it did not (which would reopen the data-layer decision).
