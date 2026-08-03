# Client Booking and Provider Workflow

This context defines the language for the phase-one client booking journey and the service provider workflow that receives and manages appointments.

## People and Records

**Service provider**:
A practitioner or clinic that offers services and owns the appointment and client records for its practice.
_Avoid_: provider account, practitioner user

**Client**:
A person seeking or receiving a service from a service provider.
_Avoid_: patient when referring to the platform record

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
