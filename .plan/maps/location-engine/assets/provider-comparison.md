# Location-data provider comparison

Research date: 2026-09-29. Candidate providers for a server-side-proxied "location engine" that will
replace the free/unauthenticated `countriesnow.space` call and the manually-pasted `googleMapLink`
field on a Practice location record. The platform defaults to India today and expects multi-country
expansion, and the whole point of this engine is to **persist** canonical codes + coordinates in our
own database — so ToS caching/storage restrictions are treated as a first-class risk, not a footnote.

All claims below are cited inline; where only secondary sources (SaaS-comparison blogs, aggregator
sites) could be reached in this research session, that is flagged explicitly rather than presented as
primary-source fact.

---

## 1. Google Maps Platform (Places API "New" + Geocoding API)

**Reliability / SLA / rate limits**
- Google Cloud publishes a formal SLA for Google Maps Platform: a **99.9% Monthly Uptime Percentage**
  commitment per covered service, with financial credits if missed and the customer meets its
  obligations under the agreement.
  [Google Maps Platform SLA](https://cloud.google.com/maps-platform/terms/sla)
- Geocoding API default quota is commonly cited as **3,000 requests/minute (~50 QPS)** per project,
  adjustable via the Cloud Console quota page; exceeding it returns `OVER_QUERY_LIMIT`/429-style errors
  and repeated abuse can lead to temporary blocks.
  [Geocoding API usage & billing](https://developers.google.com/maps/documentation/geocoding/usage-and-billing), [Geocoding strategies](https://developers.google.com/maps/documentation/geocoding/geocoding-strategies)
- Places API (New) rate/quota limits are configured per-SKU in Cloud Console; no fixed universal QPS is
  published, but the same quota-management mechanism applies. [Places API (New) docs](https://developers.google.com/maps/documentation/places/web-service/overview)

**Coverage quality — India & global**
- Global coverage is generally considered the strongest/most complete of all candidates (largest
  dataset, most POIs, best-known brand data), but Google itself publishes coverage caveats.
- India-specific gap: the newer **Address Validation API is explicitly listed as "preview" (pre-GA) for
  India**, with Google recommending callers pass `region_code` explicitly to improve results — a signal
  that India address parsing is not yet at full-GA maturity for that particular product.
  [Address Validation API coverage details](https://developers.google.com/maps/documentation/address-validation/coverage)
- General geocoding/Places coverage for India (city/POI level) is mature and widely used in production,
  but administrative-boundary precision (state/district polygon level) has known rough edges reported
  by developers working with Indian data; no official "% complete" figure is published by Google for
  India specifically.

**Cost / pricing at low-to-moderate scale**
- Pay-as-you-go, SKU-based pricing (per 1,000 requests), e.g. (US list price):
  Text/Nearby Search Essentials (IDs only) $5, Place Details Essentials $5, Place Details Pro $17,
  Place Details Enterprise $20, Place Details Enterprise+Atmosphere $25, Text/Nearby Search Pro $32,
  Enterprise $35, Enterprise+Atmosphere $40 — per 1,000 requests.
  [Google Maps Platform pricing list](https://developers.google.com/maps/billing-and-pricing/pricing)
- Each SKU carries its own free monthly allowance (Essentials 10,000/mo, Pro 5,000/mo, Enterprise
  1,000/mo, reset monthly) — separate from the old flat "$200 free credit" model.
  [Google Maps Platform pricing list](https://developers.google.com/maps/billing-and-pricing/pricing)
- The public India-region pricing page shows regionally adjusted free tiers (e.g. "70K free calls" for
  Essentials SKUs/month), but does not list per-call India-specific rates on that landing page — a
  pricing calculator must be used for exact numbers. [Google Maps Platform Pricing](https://mapsplatform.google.com/pricing/)
- Geocoding API is billed separately from Places, at its own per-1,000-request rate under the same SKU
  model. [Google Maps Platform pricing list](https://developers.google.com/maps/billing-and-pricing/pricing)

**Data shape**
- Every place has a stable, provider-specific **Place ID** (not ISO-based) that can be used to
  re-fetch fresh details later. [Places API (New) overview](https://developers.google.com/maps/documentation/places/web-service/overview)
- Country is returned with a standard **ISO 3166-1 alpha-2** short code in `address_components`; there
  is no first-party ISO 3166-2 subdivision (state) code in the API response — only human-readable
  admin-area names. Confirmed via Google's own issue tracker discussion of this exact gap.
  [Geocoding request/response docs](https://developers.google.com/maps/documentation/geocoding/requests-geocoding), [Google Issue Tracker: Geocoding API does not return ISO 3166-2 codes](https://issuetracker.google.com/issues/320857583)
- Autocomplete (New) does **not** return a full formatted address + coordinates in one call: the
  standard flow is Autocomplete → user selects a prediction → a **second** call (Place Details or
  Geocoding API) to resolve `place_id` into a formatted address and lat/lng. This is architecturally
  the same "two-call" shape as `countriesnow.space`, just with better data.
  [Autocomplete (New) docs](https://developers.google.com/maps/documentation/places/web-service/place-autocomplete)

**ToS restrictions on caching/storage — MAJOR FLAG**
- General rule: **"You must not pre-fetch, cache, or store Places API content"** beyond narrow, explicit
  exceptions. [Places API policies](https://developers.google.com/maps/documentation/places/web-service/policies)
- **`place_id` is explicitly exempted** and may be stored indefinitely.
  [Places API policies](https://developers.google.com/maps/documentation/places/web-service/policies)
- Names, ratings, reviews, phone numbers, photos etc. are meant to be **fetched live and displayed with
  attribution**, not warehoused in our own DB.
- As of the most recent terms, **coordinates may be cached for up to 30 days** — not indefinitely — under
  the general Maps Platform Terms of Service and Service Specific Terms.
  [Maps Platform Terms of Service](https://cloud.google.com/maps-platform/terms/), [Maps Service Specific Terms](https://cloud.google.com/maps-platform/terms/maps-service-terms)
- **Verdict: this is the single biggest ToS risk of all candidates for our use case.** We can store
  `place_id` forever, but persisting lat/lng or formatted address permanently in our Practice-location
  table is not clearly permitted by the public terms — Google's model assumes you re-fetch by
  `place_id` live rather than storing coordinates. This conflicts directly with the project's storage
  goal unless we architect around it (store only `place_id` + our own manually-verified copy of
  coordinates, refreshed periodically, or seek an Enterprise license clarifying storage rights).

---

## 2. Mapbox (Search / Geocoding APIs)

**Reliability / SLA / rate limits**
- Default Geocoding API rate limit is commonly documented at **600 requests/minute** per token for
  standard accounts (Mapbox's own docs state limits are "adjustable per account"); Mapbox may also
  raise or lower limits unilaterally to manage abuse or high-traffic customers.
  [Geocoding API docs](https://docs.mapbox.com/api/search/geocoding/)
- Mapbox's Terms of Service contain **no numeric uptime SLA** in the base ToS — they explicitly
  disclaim that the service will be "uninterrupted or error-free," and point to a separate SLA
  agreement page for enterprise contracts (not reachable/confirmed as offering a public percentage in
  this research). [Mapbox Terms of Service](https://www.mapbox.com/legal/tos)

**Coverage quality — India & global**
- Mapbox aggregates **160+ third-party data sources** globally, publishing informal coverage tiers
  ("Excellent," "Very Good," "Good," "Standard") rather than a per-country published list; no explicit
  India-tier classification is published, and Mapbox recommends testing coverage directly for a given
  country. [Mapbox: Data coverage and quality](https://docs.mapbox.com/help/dive-deeper/mapbox-data/), [Mapbox Geocoding product page](https://www.mapbox.com/geocoding)
- Rooftop-level accuracy is stated to exceed 70% in "key metro areas" globally, with an explicit
  `accuracy` field per result (rooftop/parcel/interpolated/etc.) so callers can filter low-confidence
  matches — useful for India where rooftop coverage is uneven. [Mapbox Geocoding product page](https://www.mapbox.com/geocoding)

**Cost / pricing at low-to-moderate scale**
- Free tier: **100,000 requests/month**. [Mapbox pricing (via search aggregation, needs confirmation against mapbox.com/pricing)](https://docs.mapbox.com/api/search/geocoding/)
- Paid, **temporary (non-storable)** geocoding: ~$0.75/1,000 requests at 100k–500k/month tier, falling to
  ~$0.45/1,000 at 1M–5M/month (secondary-source aggregation — verify exact current tier breakpoints on
  Mapbox's own pricing page before committing budget).
- Paid, **permanent (storable)** geocoding: **$5.00 per 1,000 requests** — a 6-10x premium over
  temporary geocoding, specifically because it buys the right to persist results. Using Permanent mode
  requires a credit card on file or enterprise contract.
  [Understand Temporary vs Permanent Geocoding](https://docs.mapbox.com/help/dive-deeper/understand-temporary-vs-permanent-geocoding/)

**Data shape**
- Mapbox supports filtering/returning **ISO 3166-1 alpha-2** country codes, and roughly 26 subdivisions
  additionally carry their own ISO 3166 codes (e.g., Puerto Rico is multi-typed `country,region`);
  broad ISO 3166-2 state-code coverage is not guaranteed for every country.
  [Mapbox Geocoding v5 docs](https://docs.mapbox.com/api/search/geocoding-v5/)
- Mapbox Search/Geocoding returns a full address (place name, formatted address) **and** coordinates in
  a **single call** — no separate country/state/city lookup round-trips are required, unlike
  `countriesnow.space` and unlike Google's Autocomplete-then-Details pattern.
  [Geocoding API docs](https://docs.mapbox.com/api/search/geocoding/)

**ToS restrictions on caching/storage — MAJOR FLAG (but explicitly solvable)**
- Mapbox is the **only candidate that builds the storage question directly into its billing model**:
  results are either **"Temporary"** (default; session-only use, **may not be exported, stored, or
  cached** by the customer or any third party) or **"Permanent"** (`permanent=true` flag; explicitly
  licensed for storing in a database, caching indefinitely, and reuse across sessions), at a materially
  higher per-request price.
  [Understand Temporary vs Permanent Geocoding](https://docs.mapbox.com/help/dive-deeper/understand-temporary-vs-permanent-geocoding/)
- **Verdict:** clean, explicit, and directly compatible with our storage requirement — provided we pay
  the Permanent tier and always send `permanent=true`. No ambiguity like Google's mixed 30-day/indefinite
  rules.

---

## 3. HERE (Geocoding & Search API)

**Reliability / SLA / rate limits**
- Freemium plan is rate-limited to **5 requests/second**; adding a payment method upgrades to the
  "Base Plan" which removes the hard per-second cap.
  [HERE pricing coverage — secondary source, verify on here.com/pricing](https://placematic.com/here-location-services/here-pricing/)
- Free allowance reported inconsistently across secondary sources as either **250,000 transactions/month**
  or **30,000 free requests/month** depending on plan tier — **this could not be confirmed against a
  primary HERE pricing page in this session** (the official Terms & Conditions URL redirected to a
  generic developer marketing page rather than the pricing/legal document). Treat these numbers as
  unverified until confirmed directly on here.com/en/get-started/pricing.
- No public uptime SLA percentage was found in this research; HERE Enterprise contracts likely include
  one but it is not published for standard/Freemium tiers.

**Coverage quality — India & global**
- HERE documents its own **coverage tiers per country/administrative area**: "full coverage to house
  number level" (Premium/Standard), "street-level coverage" for selected streets/cities, and
  "city-level coverage" for major cities only — implying uneven, tiered precision rather than uniform
  global rooftop coverage. [HERE Geocoder coverage guide](https://developer.here.com/documentation/geocoder/dev_guide/topics/coverage-geocoder.html)
- HERE's own guidance acknowledges that **Western geocoders (including HERE) commonly struggle with
  Indian addresses** lacking street numbers and relying on landmark descriptions, and recommends
  treating PIN codes as a confidence signal rather than ground truth — a direct, named caveat about
  India-specific weakness. [muneebdev: Indian Address Geocoding cleaning layer](https://muneebdev.com/indian-address-geocoding-cleaning-layer/)
- HERE does claim **accurate house-number-level data in 100+ countries/territories** but does not
  break out India's specific coverage tier in the documentation reached.

**Cost / pricing at low-to-moderate scale**
- Reported (secondary-source, unverified against primary pricing page) free tier around
  **30,000 free requests/month** on Base Plan or **1,000/day** on Limited Plan, then **~$1 per 1,000
  transactions** beyond that.
- HERE reportedly raised Base Plan and pay-per-transaction pricing **~6% effective April 2026** for new
  contracts/renewals (secondary source only — not confirmed on a primary HERE page).

**Data shape**
- HERE's Geocoder API uses **ISO 3166-1 alpha-3** country codes (three-letter, e.g., `IND` rather than
  `IN`) — notably different from Google/Mapbox's alpha-2 convention, which matters for any code we
  standardize on internally. [HERE Geocoder country-code resource docs](https://developer.here.com/documentation/geocoder/dev_guide/topics/resource-type-country-code.html)
- HERE's Search/Geocode & Autosuggest endpoints return full address plus coordinates in one call
  (similar shape to Mapbox), avoiding the multi-call pattern of `countriesnow.space`.

**ToS restrictions on caching/storage — MAJOR FLAG (most restrictive of all candidates)**
- General clause: customers **"may not... pre-fetch, cache, or store data or results"** except (a) as
  allowed by standard HTTP caching headers, or (b) storage/caching for **no more than 30 days**, and
  only to the extent necessary to enable or improve an individual end user's own use of the service —
  not to build a shared repository. [HERE Terms and Conditions — cited via secondary aggregation of the legal text; primary T&C page redirected to marketing content in this session, recommend re-verifying directly at here.com/legal]
- Explicitly prohibited: "caching or storing location data **for the purpose of building a repository of
  location assets** or scaling one request to serve multiple end users" — this is close to a direct
  description of what our location-engine database would do.
- Also prohibited under standard terms: sharing results with another person/entity, extracting
  business-listing/lead data, and use with ML/AI training pipelines.
- **Enterprise licenses can unlock persistent caching**, but that requires a negotiated contract, not a
  self-serve plan.
- **Verdict: HERE's standard/self-serve terms are the most directly hostile to our "store canonical
  codes + coordinates permanently" goal** of any candidate — the 30-day cap and "no repository of
  location assets" language would need an enterprise carve-out before HERE could be used as intended.

---

## 4. LocationIQ

**Reliability / SLA / rate limits**
- No published uptime SLA; ToS explicitly disclaims that the API/service will be uninterrupted, timely,
  secure, or error-free, offered "AS IS"/"AS AVAILABLE."
  [LocationIQ Terms of Service](https://locationiq.com/tos)
- Free tier: **5,000 requests/day, 2 requests/second**. [LocationIQ pricing FAQ](https://help.locationiq.com/support/solutions/articles/36000061110-what-s-pricing-like-)
- Paid tiers scale RPS with plan: e.g. "GeoCoding Lite" ~2 RPS/5,000 req-day, up to "Business Plus"
  ~30 RPS/250,000 req-day; soft-limit overage allowance of up to +100% of daily quota is included by
  default on paid plans. [LocationIQ RPS limit FAQ](https://help.locationiq.com/support/solutions/articles/36000216047-what-if-my-requests-go-over-the-rps-limit-)

**Coverage quality — India & global**
- LocationIQ's data is sourced from **OpenStreetMap, OpenAddresses, and other third-party/proprietary
  sources** (a data-aggregation model, similar in spirit to OpenCage). [LocationIQ attribution](https://locationiq.com/attribution)
- LocationIQ documents **excellent house-level accuracy for a named set of countries (US, Canada,
  Mexico, Brazil, and others)**, with **street-level accuracy for "the rest of the world"** — India is
  not called out by name in the accuracy tier, implying it likely falls in the general/street-level
  tier rather than the premium house-level tier.
  [LocationIQ accuracy FAQ](https://help.locationiq.com/support/solutions/articles/36000172493-what-is-the-level-of-accuracy-that-can-be-expected-)
- Because it inherits OpenStreetMap's community-mapped data, India coverage quality will vary by
  region/city depending on local OSM contributor density — a known general weakness of OSM-based
  providers in less-mapped parts of India (rural areas especially).

**Cost / pricing at low-to-moderate scale**
- Paid plans start at **$49/month (GeoCoding Lite)**, then $99 (Developer Plus), $200 (Starter), $500
  (Growth Plus), $950 (Business Plus) — a fairly granular, low-entry-cost ladder well suited to a
  low-volume single-vertical platform today. [LocationIQ pricing page](https://locationiq.com/pricing)

**Data shape**
- Built on Nominatim/OSM-style geocoding; returns structured address components but does not
  prominently document first-party ISO 3166-2 subdivision codes in the same way Google/Mapbox partially
  do — country-level ISO 3166-1 codes are supported for filtering.
- Autocomplete + forward geocoding return full address + coordinates in a single call — no separate
  country/state/city round trips required, matching what we need to replace `countriesnow.space`.

**ToS restrictions on caching/storage — LEAST restrictive of the mainstream candidates**
- Explicit and favorable: **"You can store response data forever."**
  [LocationIQ caching policy FAQ](https://help.locationiq.com/support/solutions/articles/36000216111-can-i-save-addresses-from-api-output-)
- Caching of **request-response pairs** (i.e., re-serving an identical query without re-hitting the
  API) is capped at 48 hours for free accounts, but **unlimited for the duration of a paid
  subscription** — a materially different (and much friendlier) distinction than "storing the data
  itself," which is unrestricted regardless of plan.
- One restriction: **no server-side caching of map tiles** (irrelevant to our geocoding/place-storage
  use case).
- **Verdict:** LocationIQ's ToS is the cleanest, least ambiguous fit for a "store forever" data model
  among the four required candidates.

---

## 5. Additional candidate found during research: OpenCage

Included because it directly solves the ToS/storage risk that dominates this comparison, and is a
credible, actively used commercial geocoder.

**Reliability / SLA / rate limits**
- No formal uptime SLA found; standard commercial "as-is" style terms are typical of this market tier
  (not independently verified against OpenCage's ToS text in this session — flagged as unverified).
- Free tier: **2,500 requests/day** (~75,000/month). Paid plans start around **$50/month for 10,000
  requests/day** (~$0.17 effective per 1,000 requests) — cheaper per-request than LocationIQ's entry
  tier at similar volume. [OpenCage Pricing](https://opencagedata.com/pricing)

**Coverage quality — India & global**
- OpenCage is a **data-aggregation geocoder** pulling from OpenStreetMap plus multiple other open
  datasets (not a single proprietary map like Google/HERE/Mapbox), which can sometimes out-perform a
  single-source provider in specific regions but inherits the same general OSM community-density
  caveats as LocationIQ for rural India coverage. [OpenCage: Reduce your Google geocoding costs](https://opencagedata.com/reducing-your-google-geocoding-costs)
- No India-specific coverage percentage was published in sources reached; would need direct testing
  against representative Indian practice addresses before adoption.

**Cost / pricing at low-to-moderate scale**
- Competitive at low volume: $50/month gets 10,000 req/day, materially higher daily ceiling than
  LocationIQ's $49/month tier (5,000 req/day) at a similar price point. [OpenCage Pricing](https://opencagedata.com/pricing)

**Data shape**
- OpenCage explicitly documents how to derive **ISO 3166-1 and ISO 3166-2 codes** from its geocoding
  response — one of the few providers with first-party documentation specifically about ISO
  subdivision-code extraction, which is directly relevant to our "store canonical codes" goal.
  [OpenCage: How to determine ISO codes for a location](https://opencagedata.com/guides/how-to-determine-the-iso-codes-for-a-location)
- Single-call forward/reverse geocoding returns full formatted address + coordinates together.

**ToS restrictions on caching/storage — BEST of all candidates researched**
- OpenCage markets itself explicitly on this point: **"You can store the data returned by the API
  permanently, even if you are no longer a customer,"** described by third-party comparison sources as
  "the most permissive licensing in the industry," with **no time limit on cached results**.
  [OpenCage: Reduce your Google geocoding costs](https://opencagedata.com/reducing-your-google-geocoding-costs)
- **Verdict:** if independently confirmed against OpenCage's own ToS page (recommended before final
  decision), this is the most storage-friendly provider of the entire set — worth a formal evaluation
  even though it wasn't in the original required list.

---

## At a glance

| Provider | Reliability / SLA & rate limits | India & global coverage | Cost at low-moderate scale | Data shape (codes + single-call) | ToS caching/storage risk |
|---|---|---|---|---|---|
| **Google Maps Platform** (Places + Geocoding) | 99.9% SLA w/ credits (published); Geocoding ~3,000 req/min (~50 QPS) default quota | Strongest global brand/POI data; India Address Validation API still in **preview**, boundary precision has known gaps | SKU-based, $5–$40/1,000 req; tiered free allowance (1k–10k calls/SKU/month) | Place ID stable but proprietary; ISO 3166-1 alpha-2 country only, **no ISO 3166-2 state codes**; Autocomplete + Details = **2 calls** | **HIGH RISK** — general no-cache rule; only `place_id` cacheable indefinitely; other content (coords) capped ~30 days |
| **Mapbox** (Search/Geocoding) | No public uptime SLA in base ToS; ~600 req/min default rate limit | 160+ aggregated sources; no published India-specific tier; per-result accuracy flag helps filter low-confidence India results | Temporary ~$0.45–0.75/1,000; **Permanent (storable) $5/1,000** | ISO 3166-1 alpha-2 (partial ISO 3166-2 subdivision support, ~26 regions); full address + coords in **1 call** | **MODERATE, but explicit & solvable** — Temporary mode forbids storage; **Permanent mode (`permanent=true`) is expressly licensed for DB storage** at higher price |
| **HERE** (Geocoding & Search) | No confirmed public SLA; Freemium capped at 5 req/sec; free-tier size unverified/conflicting in secondary sources | Tiered coverage (house/street/city level) by area; HERE's own guidance flags known India address-parsing weaknesses | ~$1/1,000 beyond free tier (secondary-sourced, ~6% 2026 price increase reported); exact primary pricing page not confirmed this session | ISO 3166-1 **alpha-3** codes (differs from Google/Mapbox alpha-2); full address + coords in 1 call | **HIGHEST RISK** — standard terms cap caching at 30 days and explicitly forbid "building a repository of location assets"; persistent storage needs an Enterprise contract |
| **LocationIQ** | No SLA; free tier 5,000 req/day @ 2 RPS; paid plans up to 30 RPS / 250k req/day | OSM + OpenAddresses + proprietary blend; explicit "street-level accuracy for rest of world" tier likely includes India (not house-level) | $49–$950/month ladder; granular, low-entry-cost | ISO 3166-1 country filtering; no first-party ISO 3166-2 emphasis; full address + coords in 1 call | **LOW RISK** — ToS explicitly states stored response data may be kept "forever"; only *request caching* (not data storage) is time-limited (48h free / unlimited paid) |
| **OpenCage** *(extra candidate)* | No confirmed SLA; free tier 2,500 req/day; $50/mo → 10,000 req/day | OSM + multi-source aggregation; no India-specific figure found; same general OSM-density caveats as LocationIQ | Cheapest entry paid tier found (~$0.17/1,000 effective at $50/mo) | First-party documented ISO 3166-1 **and** 3166-2 code derivation; full address + coords in 1 call | **LOWEST RISK found** — explicitly markets permanent storage rights, including after cancellation (verify directly against OpenCage's own ToS before final decision) |

---

## Synthesis

**Overall strongest fit:** No single provider wins on every dimension, but **Mapbox** and **LocationIQ**
are the strongest realistic choices among the four required candidates specifically *because* their ToS
explicitly and unambiguously permits the persistent storage this project needs — Mapbox via its
higher-priced "Permanent" geocoding tier, LocationIQ by default on every plan. Google Maps Platform has
the best raw data quality and the only formal uptime SLA, but its caching restrictions (place_id
exempt, everything else time-boxed or "must be fetched live") are in direct tension with the project's
goal of storing canonical codes/coordinates in the Practice-location table, and would require careful
scoping (store `place_id` as the canonical key, treat coordinates/address text as a periodically
refreshed cache rather than permanent record) or an Enterprise agreement to de-risk. **HERE's** standard
terms are the most restrictive of all — "no repository of location assets," 30-day cap — making it the
weakest fit for this project's storage model unless a negotiated enterprise license is pursued.

**Strongest specifically for India coverage:** None of the providers publish a strong, quantified,
India-specific coverage guarantee. Google likely has the deepest underlying India POI/address dataset
in absolute terms (it's the dominant consumer map in India), but its own Address Validation API is
explicitly in preview for India, undermining confidence in "production-grade, fully mature" India
support from that specific product. HERE and Mapbox are both usable but neither publishes an
India-specific accuracy tier, and HERE's own documentation candidly flags that address-parsing for
India-style addresses (landmark-based, missing street numbers) is a known weak spot across the industry,
not just for HERE. LocationIQ and OpenCage inherit OpenStreetMap's community-driven India data, which is
strong in major metros but thinner in smaller towns/rural areas. **Practical recommendation:** whichever
provider is chosen, plan to validate against a real sample of Indian practice addresses (including
Tier-2/3 cities) before committing, rather than relying on any vendor's marketing claims.

**Standout risk/blocker:** The ToS/caching dimension is the decisive constraint for this project, not
raw data quality or price. **Google Maps Platform's Places API and HERE's standard-tier terms are both
structured around "fetch live, don't warehouse," which is fundamentally at odds with a database-backed
location engine.** Any team defaulting to Google (the most familiar, highest-quality option) must design
around this from day one — e.g., store only `place_id` + our own vetted coordinates rather than treating
Google's raw response as our system of record — or budget for an Enterprise contract that grants broader
storage rights. Mapbox's Permanent-geocoding flag and LocationIQ's "store forever" clause are the
cleanest, lowest-legal-risk paths to the architecture this project actually wants, and OpenCage (found
during this research, not in the original required list) appears to be the most storage-permissive
option of all and is worth a formal follow-up evaluation before final selection.
