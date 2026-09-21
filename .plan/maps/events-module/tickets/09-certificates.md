---
type: grilling
blocked_by: [08]
---
# Define Certificates

## Question

Certificates are in scope. The schema has an issues-certificate switch on the Event and certificate fields on the Registration (an identifier, an issued time, completion).

Who is eligible (attended, or completed every required session)? Does the organizer issue certificates one by one or in bulk, or are they issued automatically on completion? What is a certificate physically (a generated PDF, a shareable page, or just a record), what does it say, and can anyone verify it from a link? Can it be revoked or reissued? Does it appear anywhere on the Registrant's or the organizer's public presence?

## Done when

Certificates have an eligibility rule, an issuing rule, a defined form and verification, and a revoke and reissue rule.

## Answer

A **Certificate** is a public, printable web page issued to one person who completed an Event, reached by its own unguessable link. It is issued by an organizer, names the people it is presented by, and can be corrected or withdrawn afterwards. There is no PDF generator in the app (the OG image route hand-writes SVG), so the document is the page itself, with a print-friendly layout so the browser's "Save as PDF" gives a keepsake.

**Switching it on.** Certificates are set per Event, using the schema's existing certificate switch, off by default. An Event with the switch off has no Issue certificates screen.

**Issuing.** Lead organizers and co-organizers (the roles that manage attendees) open an Issue certificates screen for an Event. It lists everyone who has completed it (completion is derived from attendance, with the organizer override from the attendee-management ticket), so it can only be used once the Event has ended. They can untick people, then issue all at once or issue individually later.

**Recipients.** Registrants and Companions each get their own certificate in their own name. A Companion has no contact channel, so the Registrant collects the whole party's certificates from their private page.

**Who is named.** The **lead organizer is always the issuer of record**, shown on the verification page as the accountable platform provider, so a certificate is traceable to a real provider. On top of that, the organizer chooses the **signatories** each time they issue, in any mix of organizers who took part in the Event and **guests of honour** (a chief guest or dignitary, who is usually not on the platform). A guest of honour is typed in with a **name and a title**, for example "Dr. R. Iyer, Chief Guest", and nothing is kept as a profile. Naming a guest of honour needs a confirmation tick that they agreed to be named. The platform cannot verify this; it records that the organizer said so, with who ticked it and when. Signatories appear as "Presented by".

**What it says.** The person's name, the event title, its date(s), format and place, the issue date, the signatories, and the issuer of record. The organizer may add one optional credit line, such as "6 hours of learning". The event details are copied onto the certificate when it is issued (a snapshot), so a later change to the Event does not silently change an issued certificate. This snapshot is derived from the existing snapshot pattern rather than chosen here.

**Verification.** The certificate's own public page is the check. It shows the name, event, dates, signatories, issuer of record, and whether the certificate is valid or withdrawn. Anyone with the link can view it; the link is unguessable but not secret. The page should not be indexed by search engines, since it carries a personal name.

**Correcting.** A certificate is edited in place (the same link). When it has been edited after issue, its page shows a "Corrected on <date>" note, so someone holding an older printout knows why it differs. Every edit records who made it, when and what changed, visible to organizers. Lead organizers and co-organizers may edit.

**Withdrawing.** A certificate issued by mistake is withdrawn by a lead organizer or co-organizer with a reason. Its page stays reachable and says "Withdrawn", so an old printout cannot pass as valid; the reason is recorded for organizers (whether it is shown publicly is not settled here). A withdrawn certificate can be reissued later as a new certificate with a new link.

**Left out on purpose.** No connection to provider credentials: registrants have no account, so nothing links them to a provider profile. A provider can still add a certificate to their credentials by hand, using its link as evidence.

**Consequences for other tickets.**
- Schema changes: a certificate record per person (a reference to the Registrant or Companion, an event snapshot, status, the credit line, signatories, the issuer of record, an unguessable public identifier, issued, edited and withdrawn times with who, and the edit history), plus the guest-of-honour agreement record. The registration's existing certificate identifier and issued time are replaced by this.
- Public event URL and reserved names: a public certificate page needs its own path and a reserved word for it, and should be kept out of search indexes; the canonical origin question applies.
- Guest self-service: the Registrant's private page lists the party's certificates, as their delivery channel.
- Attendee management: the Issue certificates screen sits beside it and relies on its derived completion.

**Refined by the registrant data handling ticket.** A recipient who deletes their details is asked whether to also remove their name from their Certificate. If they do, it stays at its link, reads Withdrawn and shows "Recipient removed at their request" instead of the name.
