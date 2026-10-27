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
