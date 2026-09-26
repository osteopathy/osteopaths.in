import { and, asc, count, eq, inArray, like, or } from "drizzle-orm";
import { db } from "#/db";
import { serviceProviderTable, serviceTable } from "#/db/schema";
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
 * How many providers to preview per Service on the hub (`/`) card — a small
 * taste, not the full listing. The full listing still lives on that
 * Service's own `/$service` directory (`getOsteopathDirectory`), which this
 * in no way replaces or paginates.
 */
const HUB_PROVIDER_PREVIEW_LIMIT = 4;

export type ServiceProviderPreview = {
	id: string;
	username: string;
	placeName: string | null;
	city: string;
	state: string;
	profilePhotoUrl: string | null;
};

export type PublicServiceSummaryWithProviderPreviews = PublicServiceSummary & {
	providerPreviews: ServiceProviderPreview[];
};

/**
 * Same as `getVisibleServices`, but each Service also carries a small
 * preview of its visible providers (same `status: "active"` /
 * `visibilityType: "public"` rules `getOsteopathDirectory` uses for its full
 * per-Service directory), capped at `limitPerService` per Service. A Service
 * with zero visible providers still comes back — just with an empty
 * `providerPreviews` array — so the hub can render its card without a
 * preview section rather than hiding the Service entirely.
 */
export async function getVisibleServicesWithProviderPreviews(
	limitPerService: number = HUB_PROVIDER_PREVIEW_LIMIT,
): Promise<PublicServiceSummaryWithProviderPreviews[]> {
	const services = await getVisibleServices();

	if (services.length === 0) {
		return [];
	}

	const previewsByService = await Promise.all(
		services.map((service) =>
			db
				.select({
					id: serviceProviderTable.id,
					username: serviceProviderTable.username,
					placeName: serviceProviderTable.placeName,
					city: serviceProviderTable.city,
					state: serviceProviderTable.state,
					profilePhotoUrl: serviceProviderTable.profilePhotoUrl,
				})
				.from(serviceProviderTable)
				.where(
					and(
						eq(serviceProviderTable.serviceId, service.id),
						eq(serviceProviderTable.status, "active"),
						eq(serviceProviderTable.visibilityType, "public"),
					),
				)
				.orderBy(asc(serviceProviderTable.username))
				.limit(limitPerService),
		),
	);

	return services.map((service, index) => ({
		...service,
		providerPreviews: previewsByService[index] ?? [],
	}));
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

/**
 * How many providers a single `searchAllVisibleProviders` call returns by
 * default, and the hard cap regardless of what a caller asks for — mirrors
 * the per-Service `getOsteopathDirectory`'s own `pageSize` clamp
 * (`src/features/osteopathy/directory.server.ts`), just applied across every
 * visible Service at once instead of one.
 */
const ALL_PROVIDERS_DEFAULT_PAGE_SIZE = 24;
const ALL_PROVIDERS_MAX_PAGE_SIZE = 24;

export type AllProvidersSearchFilters = {
	q?: string;
	serviceSlug?: string;
	country?: string;
	state?: string;
	city?: string;
	page?: number;
	pageSize?: number;
};

export type CrossServiceProviderResult = {
	id: string;
	username: string;
	placeName: string | null;
	description: string | null;
	city: string;
	state: string;
	country: string;
	yearsOfExperience: number | null;
	profilePhotoUrl: string | null;
	serviceSlug: string;
	serviceName: string;
};

export type CrossServiceProviderSearchResponse = {
	providers: CrossServiceProviderResult[];
	page: number;
	pageSize: number;
	total: number;
	totalPages: number;
};

/**
 * The hub's (`/`) cross-Service equivalent of `getOsteopathDirectory` —
 * searches/browses providers across EVERY visible Service at once rather
 * than one. Used for both the hub's global search box (with `q`) and its
 * "browse all providers" merged grid (no `q`). Same visibility rules as any
 * single Service's own directory: the owning Service must be
 * `active`/`retired` (`HUB_VISIBLE_SERVICE_STATUSES`), and the provider
 * itself must be `status: "active"` and `visibilityType: "public"`. A
 * `deactivated` Service's providers are excluded here exactly as they are
 * from that Service's own directory and from the hub's Service cards.
 */
export async function searchAllVisibleProviders(
	filters: AllProvidersSearchFilters = {},
): Promise<CrossServiceProviderSearchResponse> {
	const q = (filters.q || "").trim();
	const pageSize = Math.min(
		Math.max(Math.trunc(filters.pageSize || ALL_PROVIDERS_DEFAULT_PAGE_SIZE), 1),
		ALL_PROVIDERS_MAX_PAGE_SIZE,
	);

	const conditions = [
		eq(serviceProviderTable.status, "active"),
		eq(serviceProviderTable.visibilityType, "public"),
		inArray(serviceTable.status, HUB_VISIBLE_SERVICE_STATUSES),
	];

	if (q) {
		const pattern = `%${q}%`;
		conditions.push(
			or(
				like(serviceProviderTable.username, pattern),
				like(serviceProviderTable.placeName, pattern),
				like(serviceProviderTable.city, pattern),
				like(serviceProviderTable.description, pattern),
			)!,
		);
	}

	if (filters.serviceSlug) {
		conditions.push(eq(serviceTable.slug, filters.serviceSlug));
	}

	// Same exact-match location filters the per-Service directory
	// (`getOsteopathDirectory`) applies, so the hub and `/$service` narrow alike.
	const country = (filters.country || "").trim();
	const state = (filters.state || "").trim();
	const city = (filters.city || "").trim();

	if (country) {
		conditions.push(eq(serviceProviderTable.country, country));
	}

	if (state) {
		conditions.push(eq(serviceProviderTable.state, state));
	}

	if (city) {
		conditions.push(eq(serviceProviderTable.city, city));
	}

	const total = Number(
		(
			await db
				.select({ count: count() })
				.from(serviceProviderTable)
				.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
				.where(and(...conditions))
		)[0]?.count || 0,
	);
	const totalPages = Math.max(1, Math.ceil(total / pageSize));
	const page = Math.min(Math.max(Math.trunc(filters.page || 1), 1), totalPages);

	const providers = await db
		.select({
			id: serviceProviderTable.id,
			username: serviceProviderTable.username,
			placeName: serviceProviderTable.placeName,
			description: serviceProviderTable.description,
			city: serviceProviderTable.city,
			state: serviceProviderTable.state,
			country: serviceProviderTable.country,
			yearsOfExperience: serviceProviderTable.yearsOfExperience,
			profilePhotoUrl: serviceProviderTable.profilePhotoUrl,
			serviceSlug: serviceTable.slug,
			serviceName: serviceTable.name,
		})
		.from(serviceProviderTable)
		.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
		.where(and(...conditions))
		.orderBy(asc(serviceProviderTable.username))
		.limit(pageSize)
		.offset((page - 1) * pageSize);

	return { providers, page, pageSize, total, totalPages };
}
