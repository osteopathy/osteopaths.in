---
type: grilling
blocked_by: [01, 02]
claimed_by:
---
# Define Public Page Content Rendering and SEO

## Question

How should the `$username` public profile render structured About, Approach, FAQs, and the legacy-style provider statistics row, including hidden empty sections, accessible disclosure behavior, and valid FAQ structured data?

## Done when

The specification defines section order and fallback behavior, the statistics source and labels, semantic markup, FAQ interaction, escaping and safety requirements, structured-data eligibility and mapping, and how the page consumes the active revision alongside canonical provider statistics.

## Answer

Keep the current `$username` visual language and section order, but replace the single bio-driven approach copy with separate About and Approach sections whenever content exists. Render the legacy-style three-column provider-statistics row from live `service_provider_stat` values and hide it when no public stats are available. Render FAQs with accessible native disclosures, hide empty narrative sections, and include only visible complete FAQs in FAQ structured data.
