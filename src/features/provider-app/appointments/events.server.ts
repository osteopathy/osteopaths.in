import type { db } from "#/db";
import { serviceProviderAppointmentEventTable, type AppointmentEventType } from "#/db/schema";

type Executor = Pick<typeof db, "insert">;

type AppointmentEventInput = {
	serviceProviderId: string;
	appointmentId: string;
	type: AppointmentEventType;
	patientName: string;
	fromStatus?: string | null;
	toStatus?: string | null;
	fromStartAt?: Date | null;
	toStartAt?: Date | null;
	reason?: string | null;
};

/**
 * Writes one Activity log event. Call it inside the same transaction as the
 * change it describes, so an event exists exactly when its change does. A
 * caller with no transaction should catch a failure here rather than report an
 * error for a change that already succeeded.
 */
export async function recordAppointmentEvent(executor: Executor, event: AppointmentEventInput) {
	await executor.insert(serviceProviderAppointmentEventTable).values({
		serviceProviderId: event.serviceProviderId,
		appointmentId: event.appointmentId,
		type: event.type,
		patientName: event.patientName,
		fromStatus: event.fromStatus ?? null,
		toStatus: event.toStatus ?? null,
		fromStartAt: event.fromStartAt ?? null,
		toStartAt: event.toStartAt ?? null,
		reason: event.reason ?? null,
	});
}
