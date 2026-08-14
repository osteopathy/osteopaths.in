# Public provider page content seam

The public profile consumes the live `OsteopathProfileResponse.pageContent`
revision with `about`, `approach`, and ordered FAQ question/answer pairs. About
falls back to the canonical provider bio when no live revision is present.
Approach and empty custom FAQ sets remain hidden. Provider statistics continue to
come from live `service_provider_stat` rows.
