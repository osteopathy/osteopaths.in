---
type: grilling
blocked_by: [01]
claimed_by:
---
# Define Generic Public Profile JSON-LD

## Question

What standard schema.org JSON-LD should the `/$username` Public profile emit before service-specific schema types are introduced?

## Done when

The decision specifies the `ProfilePage` and `Person` relationship, the public field allowlist, URL and contact safety rules, and behavior for missing optional fields.

## Answer

Active `/$username` profiles emit a generic schema.org `ProfilePage` whose `mainEntity` is a `Person`. The payload includes only available public name, canonical URL, image, postal address, social links, phone, and email fields, omits absent optional values, and escapes `<` characters before embedding the JSON-LD script.
