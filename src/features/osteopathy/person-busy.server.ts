import { and, eq, inArray, ne } from "drizzle-orm";
import { db } from "#/db";
import { serviceProviderAppointmentTable, serviceProviderTable } from "#/db/schema";
import type { BookingPolicy } from "./booking-domain";

type DatabaseExecutor = Pick<typeof db, "query">;

/**
 * One person, one moment: the intervals a person is already booked through
 * their *other* Service provider profiles. Only times come back, never client
 * or Offering details, so another Service sees "not available" and nothing more.
 */
export async function loadBusyElsewhere(
	executor: DatabaseExecutor,
	provider: { id: string; userId: string },
): Promise<NonNullable<BookingPolicy["busyElsewhere"]>> {
	const otherProfiles = await executor.query.serviceProviderTable.findMany({
		where: and(eq(serviceProviderTable.userId, provider.userId), ne(serviceProviderTable.id, provider.id)),
		columns: { id: true },
	});
	if (otherProfiles.length === 0) return [];

	return executor.query.serviceProviderAppointmentTable.findMany({
		where: inArray(serviceProviderAppointmentTable.serviceProviderId, otherProfiles.map((profile) => profile.id)),
		columns: { startAt: true, endAt: true, status: true },
	});
}

/** The profile's own booking policy plus the person's busy times from their other profiles. */
export async function withBusyElsewhere(
	executor: DatabaseExecutor,
	provider: { id: string; userId: string },
	policy: BookingPolicy,
): Promise<BookingPolicy> {
	return { ...policy, busyElsewhere: await loadBusyElsewhere(executor, provider) };
}
