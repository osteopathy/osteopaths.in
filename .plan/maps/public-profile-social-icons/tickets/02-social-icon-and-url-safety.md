---
type: grilling
blocked_by: []
claimed_by:
---
# Define Social Icon and URL Safety Mapping

## Question

What exact platform-to-icon mapping and URL safety rules should the public profile apply to Instagram, Facebook, and LinkedIn links, including malformed records, unsupported platform values, allowed protocols, and new-tab security attributes?

## Done when

The decision defines deterministic rendering behavior for valid, invalid, and unsupported social-link records and names the accessibility and external-navigation constraints.

## Answer

- Map Instagram to `InstagramIcon`, Facebook to `Facebook01Icon`, and LinkedIn to `Linkedin01Icon` from Hugeicons.
- Trim URLs and expose only non-empty `http:` or `https:` URLs with a hostname.
- Omit unsupported platforms, blank URLs, malformed URLs, and unsafe protocols.
- Open links in a new tab with `rel="noopener noreferrer"` and expose platform names through accessible labels and titles.
