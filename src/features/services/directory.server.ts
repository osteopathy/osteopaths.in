import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "#/db";
import { serviceTable } from "#/db/schema";
import type { ServiceStatus } from "#/db/schema";

/**
 * Statuses under which a Service is browsable client-facing: `active` and
 * `retired` keep a fully visible directory (retiring only blocks *new*
 * onboarding, per the admin lifecycle), `deactivated` hides the Service and
 * every provider under it entirely, and `draft` never had a reachable
 * directory to begin with. See `serviceStatuses` in
 * `#/db/schema/service/index.ts`.
 */
const HUB_VISIBLE_SERVICE_STATUSES: readonly ServiceStatus[] = ["active", "retired"];

export type PublicServiceSummary = {
	id: string;
	name: string;
	slug: string;
	description: string;
	status: ServiceStatus;
};

/**
 * Every Service visible on the public hub (`/`) and reachable at its own
 * `/$service` directory. Unlike `listKnownServiceSlugs` (used for routing,
 * which matches on slug existence alone regardless of status), this is the
 * status-filtered "what can a client discover" list.
 */
export async function getVisibleServices(): Promise<PublicServiceSummary[]> {
	return db
		.select({
			id: serviceTable.id,
			name: serviceTable.name,
			slug: serviceTable.slug,
			description: serviceTable.description,
			status: serviceTable.status,
		})
		.from(serviceTable)
		.where(inArray(serviceTable.status, HUB_VISIBLE_SERVICE_STATUSES))
		.orderBy(asc(serviceTable.name));
}

/**
 * A single Service's public directory metadata (name/description), gated
 * to `active`/`retired`. Returns `null` for a `draft`/`deactivated` Service
 * (or a slug that doesn't exist), so its `/$service` directory has nothing
 * to render.
 */
export async function getVisibleServiceBySlug(slug: string): Promise<PublicServiceSummary | null> {
	const rows = await db
		.select({
			id: serviceTable.id,
			name: serviceTable.name,
			slug: serviceTable.slug,
			description: serviceTable.description,
			status: serviceTable.status,
		})
		.from(serviceTable)
		.where(and(eq(serviceTable.slug, slug), inArray(serviceTable.status, HUB_VISIBLE_SERVICE_STATUSES)))
		.limit(1);

	return rows[0] ?? null;
}
