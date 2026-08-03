# Define Idempotent Booking Submission

Status: open
Type: grilling
Blocked by: 01, 02

## Question

How should phase one identify a retried or double-submitted booking request and return the original appointment instead of creating a duplicate? The current direction is idempotent submission, but the request key, retention, and replay behavior remain open.
