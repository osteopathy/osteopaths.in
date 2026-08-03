import { and, eq } from "drizzle-orm";
import { db } from "#/db";
import {
	serviceProviderAppointmentTable,
	serviceProviderClientTable,
	serviceProviderOfferingTable,
	serviceProviderTable,
} from "#/db/schema";
import type { ProviderBookingDeliveryMode } from "./types";

const DEFAULT_DURATION_MINUTES = 30;

export type PublicBookingInput = {
	providerUsername: string;
	name: string;
	phone: string;
	appointmentDate: string;
	startTime: string;
	offeringId?: string;
	notes?: string;
};

export type PublicBookingResult = {
	mode: ProviderBookingDeliveryMode;
	whatsappNumber: string | null;
	appointment: typeof serviceProviderAppointmentTable.$inferSelect | null;
};

function normalizePhone(value: string) {
	return value.replace(/\D/g, "");
}

function localDateTimeToUtc(date: string, time: string, timezone: string) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
		throw new Error("Choose a valid appointment date and start time.");
	}

	const [year, month, day] = date.split("-").map(Number);
	const [hour, minute] = time.split(":").map(Number);
	if (!year || !month || !day || hour > 23 || minute > 59) {
		throw new Error("Choose a valid appointment date and start time.");
	}

	let candidate = Date.UTC(year, month - 1, day, hour, minute);
	for (let attempt = 0; attempt < 2; attempt += 1) {
		const parts = new Intl.DateTimeFormat("en-US", {
			timeZone: timezone,
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
			hourCycle: "h23",
		}).formatToParts(new Date(candidate));
		const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
		const inZoneAsUtc = Date.UTC(
			Number(values.year),
			Number(values.month) - 1,
			Number(values.day),
			Number(values.hour),
			Number(values.minute),
		);
		candidate -= inZoneAsUtc - Date.UTC(year, month - 1, day, hour, minute);
	}

	const result = new Date(candidate);
	if (!Number.isFinite(result.getTime())) throw new Error("Choose a valid appointment date and start time.");
	return result;
}

function resolveStatus(
	approvalMode: "auto_approve" | "manual_approval" | "smart_approval",
	hasPreviousVisit: boolean,
) {
	if (approvalMode === "auto_approve") return "confirmed" as const;
	if (approvalMode === "smart_approval" && hasPreviousVisit) return "confirmed" as const;
	return "requested" as const;
}

export async function createPublicBooking(headers: Headers, input: PublicBookingInput): Promise<PublicBookingResult> {
	const providerUsername = input.providerUsername.trim();
	const name = input.name.trim();
	const phone = input.phone.trim();
	if (!providerUsername) throw new Error("Provider username is required.");
	if (!name) throw new Error("Your name is required.");
	if (!normalizePhone(phone)) throw new Error("A valid phone number is required.");

	const provider = await db.query.serviceProviderTable.findFirst({
		where: and(
			eq(serviceProviderTable.username, providerUsername),
			eq(serviceProviderTable.status, "active"),
			eq(serviceProviderTable.isPublic, true),
		),
	});
	if (!provider) throw new Error("Provider not found.");

	const mode: ProviderBookingDeliveryMode = provider.bookingDeliveryMode === "wa_redirect"
		? "wa_redirect"
		: provider.bookingDeliveryMode === "both"
			? "both"
			: "platform";
	let offering: typeof serviceProviderOfferingTable.$inferSelect | undefined;
	if (input.offeringId?.trim()) {
		offering = await db.query.serviceProviderOfferingTable.findFirst({
			where: and(
				eq(serviceProviderOfferingTable.id, input.offeringId.trim()),
				eq(serviceProviderOfferingTable.serviceProviderId, provider.id),
			),
		});
		if (!offering) throw new Error("Offering not found.");
	}

	const whatsappNumber = provider.whatsappNumber?.trim() || provider.supportPhone?.trim() || null;
	if (mode === "wa_redirect") {
		return { mode, whatsappNumber, appointment: null };
	}
	if (!input.appointmentDate || !input.startTime) {
		throw new Error("Appointment date and start time are required.");
	}

	const previousClients = await db.query.serviceProviderClientTable.findMany({
		where: eq(serviceProviderClientTable.serviceProviderId, provider.id),
	});
	const normalizedPhone = normalizePhone(phone);
	const existingClient = previousClients.find((client) => normalizePhone(client.phone ?? "") === normalizedPhone);
	const client = existingClient ?? (await db.insert(serviceProviderClientTable).values({
		serviceProviderId: provider.id,
		name,
		phone,
		email: null,
		internalNotes: null,
		status: "active",
	}).returning())[0];
	if (!client) throw new Error("Unable to create client.");
	const hasPreviousVisit = Boolean(existingClient);
	const previousAppointments = await db.query.serviceProviderAppointmentTable.findMany({
		where: eq(serviceProviderAppointmentTable.serviceProviderId, provider.id),
		columns: { patientPhone: true },
	});
	const hasPreviousAppointment = previousAppointments.some((appointment) => normalizePhone(appointment.patientPhone) === normalizedPhone);
	const startAt = localDateTimeToUtc(input.appointmentDate, input.startTime, provider.timezone);
	const endAt = new Date(startAt.getTime() + (offering?.durationMinutes ?? DEFAULT_DURATION_MINUTES) * 60_000);
	const [appointment] = await db.insert(serviceProviderAppointmentTable).values({
		serviceProviderId: provider.id,
		offeringId: offering?.id ?? null,
		clientId: client.id,
		patientName: name,
		patientEmail: "",
		patientPhone: phone,
		notes: input.notes?.trim() || null,
		source: "platform_online",
		createdByRole: "client",
		status: resolveStatus(provider.approvalMode, hasPreviousVisit || hasPreviousAppointment),
		startAt,
		endAt,
	}).returning();

	if (!appointment) throw new Error("Unable to create appointment.");
	return { mode, whatsappNumber, appointment };
}
