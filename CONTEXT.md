# Client Booking and Provider Workflow

This context defines the language for the phase-one client booking journey and the service provider workflow that receives and manages appointments.

## Platform structure

**Service**:
A platform vertical, such as osteopathy, that groups everything specific to one kind of practice: its Service providers, their predefined Specializations, and its own onboarding and verification workflow. Platform admins create and configure Services.
_Avoid_: category, industry, vertical when referring to the platform record

**Module**:
A named platform capability, such as articles, events, appointments, locations, availability, client records, messaging, page content, credentials, payments, portfolio or project requests, that a Service enables for its Service providers. A Module brings its own provider-app screens, public-profile sections, access rule and settings. A Service is composed of the Modules it enables, and a Module can require another Module.
_Avoid_: feature, plugin, addon

**Notification channel**:
A delivery route, such as WhatsApp or email, that carries notifications published by Modules. A Service chooses which channels are on; Modules never depend on a particular channel.
_Avoid_: notification module, integration

**Profile approval**:
The decision that makes a Service provider's Public profile public. Each Service decides it either by review, where a platform admin approves or rejects the profile, or automatically. The profile exists from the moment the person joins the Service, but is not public until it is approved.
_Avoid_: application (that means asking to join a Shared location), registration (that means an Event Registration), onboarding when the decision itself is meant

## People and Records

**Service provider**:
A practitioner or clinic that offers services within one Service and owns the appointment and client records for its practice. A User who practices in more than one Service holds a distinct Service provider profile, with its own onboarding and approval, for each Service.
_Avoid_: provider account, practitioner user

**Client**:
A person seeking or receiving a service from a service provider.
_Avoid_: patient when referring to the platform record

**Client profile**:
A service provider's private record for a Client, which may be linked to that Client's User identity. A Client can have a distinct Client profile with each Service provider.
_Avoid_: client account, global client record

**Client profile merge**:
The deliberate consolidation of one provider-owned Client profile into another, preserving one canonical profile and its related history.
_Avoid_: account merge, automatic duplicate cleanup

**User**:
An authenticated platform identity. A User may be a Client for multiple Service providers and may also hold other platform roles.
_Avoid_: account when referring to the platform identity

**Connection**:
An accepted relationship between two Users that can be reused by messaging and future features.
_Avoid_: chat contact, conversation

**Chat request**:
A pending invitation from one User to another User to establish a Connection and communicate.
_Avoid_: message request when referring to the relationship itself

**Conversation**:
The canonical one-to-one message thread between two connected Users.
_Avoid_: chat room when referring to the product record

**Announcement**:
One-way content addressed to an organization team, with service and content context, rather than a group conversation.
_Avoid_: group chat, broadcast conversation

**Service community**:
The shared, two-way group conversation scoped to one Service, joined automatically by every Service provider approved in that Service, for provider-to-provider discussion among peers.
_Avoid_: community when the Service scope matters, group chat, forum

**Appointment**:
The platform record of a requested or scheduled time between a client and a service provider.
_Avoid_: booking record, visit unless referring to a completed encounter

**Booking request**:
A client's request to create an appointment with a service provider before the provider has completed its lifecycle decision.
_Avoid_: lead, inquiry

## Events

**Event**:
A scheduled gathering (a workshop, seminar, webinar, and so on) run by one or more Service providers, which many people register to attend. Unlike an Appointment it has many attendees, its own capacity and price, and a public page. A multi-session Event is one Event with an agenda of dated sessions, registered for as a whole.
_Avoid_: class, session when the whole Event is meant, appointment

**Unlisted event**:
An Event whose organizer turned off public listing. It is not shown on any profile or listing and is kept out of search indexes, but anyone with its link can open its page and register.
_Avoid_: private event, invite-only event (there is no access control)

**Event organizer**:
A Service provider who runs an Event, as lead organizer, co-organizer, coordinator, or a listed speaker, facilitator, or instructor. Lead organizers and co-organizers manage the Event and its Registrations; a coordinator only checks people in and marks Attendance; the other roles are only listed publicly. Each person also has a free display title shown on the Event page (for example "Attending physician"). An outside speaker who is not a provider can be listed by name, title, and short bio but has no access.
_Avoid_: host, owner

**Registration**:
A Registrant's request to attend one Event, made without an account, with a name, phone number, and email. It moves through approval, waitlist, payment, and attendance, and may bring Companions. Its party is the Registrant plus their Companions, and the party holds places together.
_Avoid_: booking, ticket, appointment

**Registrant**:
The person a Registration is for, who need not be a User.
_Avoid_: attendee before the Registration is approved, client (a Client is a provider's private record)

**Registration fee**:
A fixed amount per person that an organizer may set on a paid Event and keeps when a Registrant cancels before the cancel cutoff (and, if the Event's setting allows, when a no-show's Registration is cancelled). Each Companion adds another fee. It is never kept on a rejection, an organizer's other cancellation, or a cancelled or postponed Event, and it is not available while payments are collected online, where refunds are full.
_Avoid_: deposit, cancellation charge, booking fee

**Attendance mode**:
For a hybrid Event, how a Registration attends: in person or online. The Registrant chooses it once at registration and the whole party attends that way; each mode can have its own price, and both draw on one shared capacity. It decides which details the Registration sees: the address, or the join link once approved.
_Avoid_: ticket type, format (an Event's format is in-person, virtual, or hybrid)

**Companion**:
A person a Registrant brings along on their Registration (a plus-one). A Companion holds a place and pays the Event price but is not a Registrant: they have no Registration of their own, are checked in individually, and their attendance never makes them a Returning registrant. Screens may call them guests.
_Avoid_: guest (that means an account-less person registering, not a plus-one), attendee, plus-one in code

**Event contact**:
The contact an organizer types in for an Event (a WhatsApp number, phone number, or email), falling back to the lead organizer's profile contact. A Registrant sees it only after registering, as a "Message the organizer" button; it is never shown on the public Event page.
_Avoid_: helpline (unless the Event's contact is one), support contact

**Registration link**:
The private, unguessable link a Registrant is given when they register, which opens their registration page. It is their only access, since there is no account and no email: it shows their status, the join link once approved, and their party's Certificates, and lets them pay, cancel, and remove Companions on a free Event. It is stored hashed so it can be revoked, works until a year after the Event ends, and is re-issued by an organizer if lost.
_Avoid_: booking link, magic link (nothing is emailed), login

**Check-in link**:
A private, revocable link the lead organizer gives to door staff without accounts, letting them mark people present, add Walk-ins and enter a headcount for one Event, and nothing else. It shows names, parties and the last four digits of a phone, works only around the Event's sessions, and is named so each mark can be attributed to it.
_Avoid_: door code, staff account, coordinator (a coordinator is a signed-in Event organizer role)

**Attendance**:
An organizer's mark that one person (a Registrant or a Companion) was present at one session of an Event, recorded with who marked it and when. A person has attended an Event when present at any session, and has completed it when present at every required session, unless an organizer overrides completion.
_Avoid_: check-in when the record itself is meant, no-show (there is no separate absent mark)

**Certificate**:
A public, printable page issued by an organizer to one person (a Registrant or a Companion) who completed an Event, reached by its own unguessable link. It names the lead organizer as issuer of record and any Signatories, shows whether it is valid or withdrawn, and can be corrected in place, with a "corrected on" note.
_Avoid_: diploma, badge, credential (a Credential is a provider's own qualification record)

**Signatory**:
A person a Certificate is presented by: an organizer who took part in the Event, or a guest of honour typed in with a name and a title, whom the organizer confirms agreed to be named. A guest of honour is usually not a User and is not kept as a profile.
_Avoid_: issuer (the lead organizer is the issuer of record), signer

**Walk-in**:
A person who turns up at an Event without having registered. An organizer either adds them as a named Registration on the spot (approved and marked present, so they can get a Certificate) or records them only in an unnamed headcount, kept once for the Event or per session, which is for reporting and never affects capacity.
_Avoid_: drop-in, on-the-spot registrant

**Anonymised registration**:
A Registration whose personal details (the Registrant's and Companions' names, phone and email, and notes) have been wiped, either because two years have passed since its Event ended or because the Registrant asked. It remains as counts, attendance and payment state, shown as "Deleted registrant".
_Avoid_: deleted registration (the record itself stays)

**Returning registrant**:
A Registrant whose email and phone both match an earlier Registration that was marked attended at an Event run by the lead organizer or a co-organizer of this Event. An Event in the returning-registrants approval mode approves them on submit and reviews first-timers.
_Avoid_: repeat client, member

**Waitlist**:
The ordered queue of Registrations that did not fit within an Event's capacity, promoted into a place automatically or by an organizer, according to the Event's promotion setting.
_Avoid_: standby, overflow

## Public presence

**Public profile**:
The public-facing profile for an active service provider, addressed by its username and containing the provider information shared with clients.
_Avoid_: username page, account page

**Social link**:
A provider-owned online-presence link that a client can follow from the public profile to an external platform.
_Avoid_: social media account, contact link

**Provider page content**:
Provider-authored narrative content displayed on the provider's public profile, including sections such as About, Approach, and FAQs.
_Avoid_: website content when referring to the provider's public profile narrative.

**Page revision**:
A saved historical version of a provider's page content that can be previewed or restored as the current public content.
_Avoid_: draft when the version is already saved and public.

## Service locations and availability

**Practice location**:
A reusable named place where a service provider offers services to Clients, with the client-facing address or location details.
_Avoid_: branch, office, venue

**Offering**:
What a Service provider makes available for Clients to book, with the details needed to request an Appointment, such as a 60-minute initial consultation. Each Offering belongs to one Service provider profile.
_Avoid_: product, package, service (that word means the platform's Service, the vertical)

**Schedule window**:
A provider's bookable day-and-time interval assigned to one Practice location, either as part of the recurring weekly schedule or as a date-specific override.
_Avoid_: time slot when referring to provider configuration

**Availability setup mode**:
The provider's chosen way to author recurring Schedule windows: Simple uses shared hours with one Practice location per selected weekday; Detailed allows multiple location-specific windows per weekday. Both modes produce the same Schedule windows.
_Avoid_: separate availability system, legacy hours

**Location-specific offering availability**:
The relationship that enables an Offering at a Practice location and may define location-specific details such as duration, price, or instructions.
_Avoid_: location service, branch offering

**Offering snapshot**:
The Offering details frozen on an Appointment after it reaches a terminal lifecycle status, preserving the final historical record.
_Avoid_: booking-time offering snapshot

**Appointment location snapshot**:
The Practice location details frozen on an Appointment after it reaches a terminal lifecycle status, preserving the final historical record.
_Avoid_: booking-time location snapshot

## Shared locations and team booking

**Shared location**:
A Practice location managed jointly by several service providers: the place itself plus its management group of one or more Location admins and members. Each member is a Service provider profile, joining by invitation or application. Bookings made at it pay its Location account. It works on its own, with nothing above it, and may include providers from different Services.
_Avoid_: clinic, branch, chain, team (already means the hidden per-Service admin scope)

**Location admin**:
A User who manages a Shared location, and need not be a member or a provider (a front-desk manager, for example): invites and removes members, approves applications, sets its opening hours and Offering catalog, and manages its Location account.
_Avoid_: owner, clinic admin

**Team booking**:
A Booking request addressed to a Shared location rather than a named service provider, fulfilled by any available member of its Team pool.
_Avoid_: group appointment (that means several clients at once)

**Team pool**:
The members interchangeable for one Team booking: those at that Shared location, in the same Service, who opted into the requested Offering from its Offering catalog.
_Avoid_: team when the eligible set is what's meant

**Offering catalog**:
The Offerings a Shared location defines, each with one duration and price, that members opt into so they can be pooled for a Team booking. A member's personal Offerings stay per provider.
_Avoid_: menu, price list

**Location account**:
The payment-receiving account of a standalone Shared location, which receives payment for every booking made there.
_Avoid_: clinic wallet, provider account when the Shared location is the payee

**Member split**:
The configured share of Location account money attributed to the member who delivered an appointment, and paid out to that member.
_Avoid_: commission, revenue share when the configured rule itself is meant

**Working arrangement**:
How a Shared location member may practise outside that location, as one of three nested levels: one-location (this Shared location only, no personal locations and no other Shared locations), individual (this Shared location plus their own independent practice at personal Practice locations), or multi-location (this Shared location, independent practice, and other Shared locations).
_Avoid_: exclusivity, contract type

**Working agreement**:
The explicit terms between a Shared location and one member, unique to that member, carrying their Working arrangement; sent to the provider with the invitation and changeable by a Location admin. It binds the member's provider profile only.
_Avoid_: contract, membership settings
