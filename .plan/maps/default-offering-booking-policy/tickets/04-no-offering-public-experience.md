---
type: grilling
blocked_by: [01]
---
# Explaining profiles without an Offering
## Question

How should the public profile and booking dialog explain that an existing provider has no configured Offering, distinguishing setup absence from a fully booked or unavailable schedule?
## Done when

The public action, dialog state, message copy, contact fallback, and behavior after a provider adds an Offering are specified.
## Answer

An existing provider with no Offering is a setup state, not an unavailable or fully
booked schedule. The public profile removes the online booking action and explains that
the practice is updating its offerings, directing visitors to configured contact details.
The booking dialog's corresponding state says that online booking is being set up and
offers direct call and email links rather than fields, dates, or the ordinary “no
available times” message. Adding an Offering restores the normal profile action and
booking dialog automatically.
