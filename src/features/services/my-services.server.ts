import { asc, eq } from "drizzle-orm";
import { db } from "#/db";
import { serviceProviderTable, serviceTable, userApplicationTable } from "#/db/schema";
import type { ServiceStatus } from "#/db/schema";
import { auth } from "#/lib/auth";

/**
 * How the signed-in User relates to a Service:
 * - `provider`: has a provider profile there (dashboard access, regardless of
 *   the Service's lifecycle status — see `requireOsteopathyProvider`).
 * - `pending`: applied and is waiting on review.
 * - `rejected`: applied and was rejected (can't re-apply — one application per
 *   User per Service).
 * - `available`: never applied, and the Service is `active` (the only status
 *   that accepts new applications).
 */
export type ServiceMembership = "provider" | "pending" | "rejected" | "available";

export type MyServiceEntry = {
	id: string;
	name: string;
	slug: string;
	status: ServiceStatus;
	membership: ServiceMembership;
};

type ServiceRow = { id: string; name: string; slug: string; status: ServiceStatus };
type ApplicationRow = { serviceId: string; status: "pending" | "under-review" | "approved" | "rejected" };

/**
 * Pure classification of every Service relative to one User. A Service is
 * listed when the User has a tie to it (provider/application) or when it's
 * `active` and open for a fresh application; retired/deactivated/draft
 * Services the User has no tie to are omitted.
 */
export function resolveMyServices(input: {
	services: ServiceRow[];
	providerServiceIds: ReadonlySet<string>;
	applications: ApplicationRow[];
}): MyServiceEntry[] {
	const applicationByService = new Map(input.applications.map((application) => [application.serviceId, application]));
	const entries: MyServiceEntry[] = [];

	for (const service of input.services) {
		let membership: ServiceMembership;
		const application = applicationByService.get(service.id);

		if (input.providerServiceIds.has(service.id)) {
			membership = "provider";
		} else if (application) {
			membership = application.status === "rejected" ? "rejected" : "pending";
		} else if (service.status === "active") {
			membership = "available";
		} else {
			continue;
		}

		entries.push({ id: service.id, name: service.name, slug: service.slug, status: service.status, membership });
	}

	return entries;
}

export async function getMyServices(headers: Headers): Promise<MyServiceEntry[]> {
	const session = await auth.api.getSession({ headers });
	const userId = session?.user?.id;
	if (!userId) {
		throw new Error("Please sign in to continue.");
	}

	const [services, providers, applications] = await Promise.all([
		db
			.select({ id: serviceTable.id, name: serviceTable.name, slug: serviceTable.slug, status: serviceTable.status })
			.from(serviceTable)
			.orderBy(asc(serviceTable.name)),
		db.select({ serviceId: serviceProviderTable.serviceId }).from(serviceProviderTable).where(eq(serviceProviderTable.userId, userId)),
		db
			.select({ serviceId: userApplicationTable.serviceId, status: userApplicationTable.status })
			.from(userApplicationTable)
			.where(eq(userApplicationTable.userId, userId)),
	]);

	return resolveMyServices({
		services,
		providerServiceIds: new Set(providers.map((provider) => provider.serviceId)),
		applications,
	});
}
