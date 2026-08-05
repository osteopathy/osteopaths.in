# Client Booking and Provider Workflow

This context defines the language for the phase-one client booking journey and the service provider workflow that receives and manages appointments.

## People and Records

**Service provider**:
A practitioner or clinic that offers services and owns the appointment and client records for its practice.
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

**Appointment**:
The platform record of a requested or scheduled time between a client and a service provider.
_Avoid_: booking record, visit unless referring to a completed encounter

**Booking request**:
A client's request to create an appointment with a service provider before the provider has completed its lifecycle decision.
_Avoid_: lead, inquiry

## Public presence

**Public profile**:
The public-facing profile for an active service provider, addressed by its username and containing the provider information shared with clients.
_Avoid_: username page, account page

**Social link**:
A provider-owned online-presence link that a client can follow from the public profile to an external platform.
_Avoid_: social media account, contact link
