---
type: research
blocked_by: []
claimed_by:
---
# What Takeout is and what adopting it commits us to

## Question

Using primary sources only, establish what Takeout is today and what building on it commits us to. Start from [assets/00-grounding-facts.md](../assets/00-grounding-facts.md), then go to the sources: https://takeout.tamagui.dev/docs/intro, /docs/getting-started, the repository https://github.com/tamagui/takeout2 (README, `docs/publishing.md`, licence), and the One 2 and Tamagui documentation.

Find, and mark each as confirmed or unknown:
1. **How the template is adopted.** Clone and own, or does it keep receiving upstream changes (an earlier version had an update bot)? What do we own after day one?
2. **Maturity and risk** of One 2, Lime Sync (`orez-lite`) and takeout-ui: versions, release cadence, who maintains them, known production users, open issues about native builds and Cloudflare. The starter itself moved off Expo and another host recently; what does that say about stability?
3. **Native in practice.** What "100% native" means here (SwiftUI and Compose, or React Native views), what One's native build needs, the signing and continuous build story without Expo, and how a fix reaches phones between store releases (over-the-air updates).
4. **Runtime and toolchain**: Bun 1.4.2 and Node 24.16 against ours; anything that conflicts with Cloudflare Workers as we use it.
5. **Licences and cost.** MIT for source; check each third-party piece (components, fonts, icons) for paid parts.
6. **Cloudflare limits** that matter: Durable Object SQLite size and throughput, Workers limits, expected monthly cost at our size.
7. **The sync model**: how queries and mutations are defined, what the Zero model cannot do (joins, search, aggregates), and how permissions are enforced.

## Done when

A findings file in `assets/` answers each item or says it is unknown, with source links, version numbers and the date read, and ends with a short list of risks ranked by how much they could hurt this port.

## Answer

Read 2026-10-27 from the repo, One/Zero/Cloudflare docs and npm. Full detail, sources and confirmed/unknown tags: [assets/01-what-takeout-is-and-assumes.md](../assets/01-what-takeout-is-and-assumes.md).

- **Adoption:** MIT, clone and own. No upstream sync or update bot found. We would own `takeout-ui` (0.1.0, inside the repo, not on npm), the patches, CI and every dependency bump.
- **Maturity:** very fast churn (One 2.7.2 to 2.11.4 and Tamagui 3.0.13 to 3.1.5 in about 12 days). Essentially one maintainer. Lime Sync (`orez-lite` 0.16.x, since Feb 2026) is pre-1.0 with no outside production users found.
- **Native:** React Native with bound SwiftUI/Compose components, not a Swift/Kotlin rewrite. Android Compose set is small. Signing and native CI are undocumented; the template's CI builds no native app. OTA updates exist (JS and assets only, runtime-version gated).
- **Toolchain:** Node 24.16+ (ours 24.21 fine), Bun 1.4.2+ (ours 1.3.14), Vite 8, Drizzle beta. No hard conflict with Workers.
- **Cost and limits:** no paid parts found. One SQLite Durable Object holds the whole app: 10 GB, about 1,000 requests per second soft limit. A monthly cost at our size is unknown.
- **Sync model:** ZQL has no aggregates, group-by, full-text search or column projection; permissions are query filters and mutator checks; Zero has no offline writes. Whether it can host our booking transaction is unknown.

Top risks: (1) the data layer gaps hit admin, analytics, search and booking; (2) a young single-maintainer sync engine; (3) undocumented native signing, CI and release as a one-person team; (4) version churn; (5) UI rewrite size.
