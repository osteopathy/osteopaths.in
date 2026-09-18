import { db } from "#/db";

// Slugs change rarely (a Service's slug is immutable once created) and are
// never sensitive, so a short in-memory cache avoids a DB round trip on every
// server-rendered request without risking meaningfully stale routing
// decisions.
const CACHE_TTL_MS = 30_000;
let cached: { slugs: string[]; expiresAt: number } | null = null;

/**
 * Every Service slug that has ever existed, regardless of status — matches
 * on slug existence alone, the same way `provider-access.ts`'s route
 * predicates and the username/slug collision check need it to. Discovery
 * (what's shown in a directory) is the only thing a Service's status should
 * ever filter; this list is not for discovery.
 */
export async function listKnownServiceSlugs(): Promise<string[]> {
	const now = Date.now();
	if (cached && cached.expiresAt > now) {
		return cached.slugs;
	}

	const rows = await db.query.serviceTable.findMany({
		columns: { slug: true },
	});
	const slugs = rows.map((row) => row.slug);
	cached = { slugs, expiresAt: now + CACHE_TTL_MS };
	return slugs;
}

export async function serviceSlugExists(slug: string): Promise<boolean> {
	if (!slug) return false;
	const slugs = await listKnownServiceSlugs();
	return slugs.includes(slug);
}
