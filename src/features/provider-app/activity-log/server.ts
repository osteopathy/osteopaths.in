import { desc, eq, inArray } from "drizzle-orm";
import { db } from "#/db";
import {
	serviceProviderAppointmentEventTable,
	serviceProviderAppointmentImpactAlertTable,
	serviceProviderAppointmentTable,
} from "#/db/schema";
import { requireOsteopathyProvider } from "../provider-access.server";
import { buildActivityLog, type ActivityEntry } from "./build";

const RECENT_ROWS = 100;

export async function getActivityLog(headers: Headers, serviceSlug: string): Promise<ActivityEntry[]> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [appointments, alerts] = await Promise.all([
		db
			.select({
				id: serviceProviderAppointmentTable.id,
				patientName: serviceProviderAppointmentTable.patientName,
				source: serviceProviderAppointmentTable.source,
				status: serviceProviderAppointmentTable.status,
				statusReason: serviceProviderAppointmentTable.statusReason,
				startAt: serviceProviderAppointmentTable.startAt,
				createdAt: serviceProviderAppointmentTable.createdAt,
				updatedAt: serviceProviderAppointmentTable.updatedAt,
			})
			.from(serviceProviderAppointmentTable)
			.where(eq(serviceProviderAppointmentTable.serviceProviderId, providerId))
			.orderBy(desc(serviceProviderAppointmentTable.updatedAt))
			.limit(RECENT_ROWS),
		db
			.select({
				id: serviceProviderAppointmentImpactAlertTable.id,
				message: serviceProviderAppointmentImpactAlertTable.message,
				createdAt: serviceProviderAppointmentImpactAlertTable.createdAt,
			})
			.from(serviceProviderAppointmentImpactAlertTable)
			.where(eq(serviceProviderAppointmentImpactAlertTable.serviceProviderId, providerId))
			.orderBy(desc(serviceProviderAppointmentImpactAlertTable.createdAt))
			.limit(RECENT_ROWS),
	]);
	// Events for exactly the Appointments in view, so an older Appointment never shows a stale derived entry.
	const events = appointments.length
		? await db
			.select({
				id: serviceProviderAppointmentEventTable.id,
				appointmentId: serviceProviderAppointmentEventTable.appointmentId,
				type: serviceProviderAppointmentEventTable.type,
				patientName: serviceProviderAppointmentEventTable.patientName,
				toStatus: serviceProviderAppointmentEventTable.toStatus,
				fromStartAt: serviceProviderAppointmentEventTable.fromStartAt,
				toStartAt: serviceProviderAppointmentEventTable.toStartAt,
				reason: serviceProviderAppointmentEventTable.reason,
				createdAt: serviceProviderAppointmentEventTable.createdAt,
			})
			.from(serviceProviderAppointmentEventTable)
			.where(inArray(serviceProviderAppointmentEventTable.appointmentId, appointments.map((appointment) => appointment.id)))
		: [];
	return buildActivityLog(appointments, alerts, events);
}
