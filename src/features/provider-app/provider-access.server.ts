import { and, eq } from "drizzle-orm";
import { db } from "#/db";
import { serviceProviderTable, serviceTable } from "#/db/schema";
import { auth } from "#/lib/auth";

const OSTEOPATHY_SLUG = "osteopathy";

export async function requireOsteopathyProvider(
	headers: Headers,
): Promise<{ userId: string; providerId: string }> {
	const session = await auth.api.getSession({ headers });
	if (!session?.user?.id) {
		throw new Error("Please sign in to continue.");
	}

	const service = await db.query.serviceTable.findFirst({
		where: eq(serviceTable.slug, OSTEOPATHY_SLUG),
	});
	if (!service) {
		throw new Error("Osteopathy service is not configured.");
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
