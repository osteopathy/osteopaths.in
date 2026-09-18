import { and, eq } from "drizzle-orm";

/**
 * Authorizes the current session against a specific Service's provider
 * profile. `serviceSlug` is resolved from the request's `$service` route
 * param — this matches on slug existence alone, regardless of the Service's
 * `status`, so an approved provider in a `retired`/`deactivated` Service can
 * still reach their own dashboard. Only public/directory discovery is
 * filtered by `status`, never this authorization chokepoint.
 */
export async function requireOsteopathyProvider(
	headers: Headers,
	serviceSlug: string,
): Promise<{ userId: string; providerId: string }> {
	const [{ auth }] = await Promise.all([import("#/lib/auth")]);
	const session = await auth.api.getSession({ headers });
	if (!session?.user?.id) {
		throw new Error("Please sign in to continue.");
	}

	const [{ db }, { serviceProviderTable, serviceTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const service = await db.query.serviceTable.findFirst({
		where: eq(serviceTable.slug, serviceSlug),
	});
	if (!service) {
		throw new Error("This service is not configured.");
	}

	const provider = await db.query.serviceProviderTable.findFirst({
		where: and(
			eq(serviceProviderTable.userId, session.user.id),
			eq(serviceProviderTable.serviceId, service.id),
		),
	});
	if (!provider) {
		throw new Error("No provider profile found. Complete onboarding first.");
	}

	return { userId: session.user.id, providerId: provider.id };
}
