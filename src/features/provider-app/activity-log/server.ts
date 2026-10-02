import { desc, eq } from "drizzle-orm";
import { db } from "#/db";
import { serviceProviderAppointmentImpactAlertTable, serviceProviderAppointmentTable } from "#/db/schema";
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
	return buildActivityLog(appointments, alerts);
}
