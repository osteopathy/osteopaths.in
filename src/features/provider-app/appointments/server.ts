import { and, asc, eq, gte, lt } from "drizzle-orm";
import { requireOsteopathyProvider } from "../provider-access.server";
import { findClientByPhone } from "../clients/server";

export type AppointmentRecord = typeof import("#/db/schema").serviceProviderAppointmentTable.$inferSelect;

export type AppointmentStatus = AppointmentRecord["status"];

export type AppointmentListFilters = {
	from?: string;
	to?: string;
	status?: AppointmentStatus;
};

export type CreateAppointmentInput = {
	name: string;
	email?: string;
	phone: string;
	startAt: string;
	endAt: string;
	offeringId?: string;
	notes?: string;
};

function dateBoundary(value: string | undefined, endOfDay = false) {
	if (!value) return undefined;
	const timestamp = Date.parse(`${value}T00:00:00.000Z`);
	if (!Number.isFinite(timestamp)) {
		throw new Error("Appointment dates must use YYYY-MM-DD format.");
	}
	return endOfDay ? timestamp + 24 * 60 * 60 * 1000 : timestamp;
}

export async function listAppointments(headers: Headers, filters: AppointmentListFilters = {}) {
	const { providerId } = await requireOsteopathyProvider(headers);
	const [{ db }, { serviceProviderAppointmentTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const whereClauses = [eq(serviceProviderAppointmentTable.serviceProviderId, providerId)];
	const from = dateBoundary(filters.from);
	const to = dateBoundary(filters.to, true);
	if (from !== undefined && to !== undefined && from >= to) {
		throw new Error("The appointment start date must be before the end date.");
	}

	if (from !== undefined) whereClauses.push(gte(serviceProviderAppointmentTable.startAt, new Date(from)));
	if (to !== undefined) whereClauses.push(lt(serviceProviderAppointmentTable.startAt, new Date(to)));
	if (filters.status) whereClauses.push(eq(serviceProviderAppointmentTable.status, filters.status));

	return db.query.serviceProviderAppointmentTable.findMany({
		where: and(...whereClauses),
		orderBy: [asc(serviceProviderAppointmentTable.startAt)],
	});
}

function appointmentTimestamp(value: string, label: string) {
	const timestamp = Date.parse(value);
	if (!Number.isFinite(timestamp)) throw new Error(`${label} must be a valid date and time.`);
	return new Date(timestamp);
}

export async function findAppointmentClient(headers: Headers, phone: string) {
	return findClientByPhone(headers, phone);
}

export async function createAppointment(headers: Headers, input: CreateAppointmentInput) {
	const { userId, providerId } = await requireOsteopathyProvider(headers);
	const name = input.name?.trim();
	const phone = input.phone?.trim();
	if (!name) throw new Error("Patient name is required.");
	if (!phone) throw new Error("Patient phone is required.");

	const startAt = appointmentTimestamp(input.startAt, "Appointment start");
	const endAt = appointmentTimestamp(input.endAt, "Appointment end");
	if (startAt >= endAt) throw new Error("Appointment end must be after the start.");

	const [{ db }, { serviceProviderAppointmentTable, serviceProviderOfferingTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);
	let offeringId = input.offeringId?.trim() || null;
	if (offeringId) {
		const offering = await db.query.serviceProviderOfferingTable.findFirst({
			where: and(eq(serviceProviderOfferingTable.id, offeringId), eq(serviceProviderOfferingTable.serviceProviderId, providerId)),
		});
		if (!offering) throw new Error("Offering not found.");
	}

	const client = await findClientByPhone(headers, phone);
	const [created] = await db.insert(serviceProviderAppointmentTable).values({
		userId,
		serviceProviderId: providerId,
		offeringId,
		clientId: client?.id ?? null,
		patientName: name,
		patientEmail: input.email?.trim() || "",
		patientPhone: phone,
		notes: input.notes?.trim() || null,
		source: "provider_offline",
		createdByRole: "provider",
		status: "confirmed",
		startAt,
		endAt,
	}).returning();

	if (!created) throw new Error("Unable to create appointment.");
	return created;
}
