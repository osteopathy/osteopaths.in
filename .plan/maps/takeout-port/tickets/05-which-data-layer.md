---
type: grilling
blocked_by: [01, 02]
claimed_by:
---
# Which data layer: keep Turso or move to Takeout's synced SQLite

## Question

Decide where Carepath's data lives once the provider app is rebuilt: Takeout's model (SQLite in a Durable Object with Zero-style sync), the current Turso database behind an API the new app calls, or a mix (sync for a provider's own live data, Turso as the record).

Weigh, using the findings from the research tickets: our relational model (a person with several Service provider profiles, appointments, events, the cross-Service "one person, one moment" check), booking correctness (double-booking is prevented today by serialized write transactions), how many Durable Objects there would be and who owns each (per provider, per person, per Service), queries that read across providers (the admin console, analytics, the public directory and sitemap), moving the existing data (24 providers, 12 appointments) and the production versus staging databases, backups and restore, cost, and lock-in.

## Done when

One option is chosen with reasons, with the owner of each data store named, how booking stays correct, and what happens to cross-provider queries.
