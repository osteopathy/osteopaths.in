import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "#/db";
import {
	serviceProviderDateWiseScheduleTable,
	serviceProviderAppointmentImpactAlertTable,
	serviceProviderLocationOfferingTable,
	serviceProviderAppointmentTable,
	serviceProviderOfferingTable,
	serviceProviderPracticeLocationTable,
	serviceProviderTable,
	serviceProviderWeeklyHoursTable,
} from "#/db/schema";
import { requireOsteopathyProvider } from "../provider-access.server";
import type { AppointmentLocationMode, PracticeLocationInput, ProviderLocationSettings } from "./types";

async function ensurePrimaryLocation(providerId: string) {
	const existing = await db.query.serviceProviderPracticeLocationTable.findFirst({
		where: and(eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId), eq(serviceProviderPracticeLocationTable.isPrimary, true)),
	});
	if (existing) return existing;
	const provider = await db.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId) });
	if (!provider) throw new Error("No provider profile found. Complete onboarding first.");
	const [location] = await db.insert(serviceProviderPracticeLocationTable).values({
		serviceProviderId: providerId,
		name: provider.placeName?.trim() || "Primary location",
		street: provider.street,
		city: provider.city,
		state: provider.state,
		postalCode: provider.postalCode,
		country: provider.country,
		supportPhone: provider.supportPhone,
		googleMapLink: provider.googleMapLink,
		isPrimary: true,
	}).returning();
	if (!location) throw new Error("Unable to create the primary Practice location.");
	return location;
}

export async function getProviderLocationSettings(headers: Headers, serviceSlug: string): Promise<ProviderLocationSettings> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	await ensurePrimaryLocation(providerId);
	const [provider, locations, offerings, weeklyWindows, dateOverrides, impactAlerts] = await Promise.all([
		db.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId) }),
		db.select().from(serviceProviderPracticeLocationTable).where(eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId)).orderBy(asc(serviceProviderPracticeLocationTable.isPrimary), asc(serviceProviderPracticeLocationTable.name)),
		db.select({ id: serviceProviderOfferingTable.id, name: serviceProviderOfferingTable.name }).from(serviceProviderOfferingTable).where(eq(serviceProviderOfferingTable.serviceProviderId, providerId)).orderBy(asc(serviceProviderOfferingTable.sortOrder)),
		db.select().from(serviceProviderWeeklyHoursTable).where(eq(serviceProviderWeeklyHoursTable.serviceProviderId, providerId)),
		db.select().from(serviceProviderDateWiseScheduleTable).where(eq(serviceProviderDateWiseScheduleTable.serviceProviderId, providerId)),
		db.query.serviceProviderAppointmentImpactAlertTable.findMany({
			where: eq(serviceProviderAppointmentImpactAlertTable.serviceProviderId, providerId),
			orderBy: [asc(serviceProviderAppointmentImpactAlertTable.createdAt)],
		}),
	]);
	const availability = await db.select().from(serviceProviderLocationOfferingTable)
		.where(inArray(serviceProviderLocationOfferingTable.locationId, locations.map((location) => location.id)));
	return {
		mode: provider?.appointmentLocationMode ?? "single",
		locations: locations.map((location) => ({ ...location, enabledOfferingIds: availability.filter((item) => item.locationId === location.id).map((item) => item.offeringId) })),
		offerings,
		weeklyWindows: weeklyWindows.map((window) => ({ id: window.id, locationId: window.locationId ?? "", weekday: window.weekday, startTime: window.startTime, endTime: window.endTime })),
		dateOverrides: dateOverrides.map((window) => ({ id: window.id, locationId: window.locationId ?? "", date: window.date, startTime: window.startTime, endTime: window.endTime, disabled: window.disabled })),
		impactAlerts,
	};
}

export async function setAppointmentLocationMode(headers: Headers, serviceSlug: string, mode: AppointmentLocationMode) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	if (mode !== "single" && mode !== "multiple") throw new Error("Choose a valid appointment location mode.");
	await ensurePrimaryLocation(providerId);
	await db.update(serviceProviderTable).set({ appointmentLocationMode: mode }).where(eq(serviceProviderTable.id, providerId));
	return { ok: true as const };
}

export async function savePracticeLocation(headers: Headers, serviceSlug: string, input: PracticeLocationInput) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const values = {
		name: input.name.trim(), street: input.street.trim(), city: input.city.trim(), state: input.state.trim(),
		postalCode: input.postalCode?.trim() || null, country: input.country.trim(), supportPhone: input.supportPhone?.trim() || null,
		googleMapLink: input.googleMapLink?.trim() || null,
	};
	if (!values.name || !values.street || !values.city || !values.state || !values.country) throw new Error("Complete the Practice location name and address.");
	return db.transaction(async (tx) => {
		const previousEnabledOfferingIds = input.id
			? (await tx.select({ offeringId: serviceProviderLocationOfferingTable.offeringId })
				.from(serviceProviderLocationOfferingTable)
				.where(eq(serviceProviderLocationOfferingTable.locationId, input.id)))
				.map((item) => item.offeringId)
			: [];
		const location = input.id
			? (await tx.update(serviceProviderPracticeLocationTable).set(values).where(and(eq(serviceProviderPracticeLocationTable.id, input.id), eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId))).returning())[0]
			: (await tx.insert(serviceProviderPracticeLocationTable).values({ serviceProviderId: providerId, ...values }).returning())[0];
		if (!location) throw new Error("Practice location not found.");
		const provider = await tx.query.serviceProviderTable.findFirst({
			where: eq(serviceProviderTable.id, providerId),
			columns: { appointmentLocationMode: true },
		});
		if (provider?.appointmentLocationMode === "single" && location.isPrimary) {
			await tx.update(serviceProviderTable).set({
				placeName: values.name,
				street: values.street,
				city: values.city,
				state: values.state,
				postalCode: values.postalCode,
				country: values.country,
				supportPhone: values.supportPhone ?? "",
				googleMapLink: values.googleMapLink,
			}).where(eq(serviceProviderTable.id, providerId));
		}
		const ownedOfferings = await tx.select({ id: serviceProviderOfferingTable.id }).from(serviceProviderOfferingTable).where(eq(serviceProviderOfferingTable.serviceProviderId, providerId));
		const enabled = input.enabledOfferingIds.filter((id) => ownedOfferings.some((offering) => offering.id === id));
		const disabledOfferingIds = previousEnabledOfferingIds.filter((id) => !enabled.includes(id));
		if (input.id) {
			const appointments = await tx.select({ id: serviceProviderAppointmentTable.id })
				.from(serviceProviderAppointmentTable)
				.where(and(
					eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
					eq(serviceProviderAppointmentTable.locationId, location.id),
					inArray(serviceProviderAppointmentTable.status, ["requested", "pending", "accepted", "confirmed"]),
				));
			if (appointments.length) await tx.insert(serviceProviderAppointmentImpactAlertTable).values({
				serviceProviderId: providerId,
				source: disabledOfferingIds.length ? "offering" : "location",
				message: `Practice location details changed for ${appointments.length} active appointment${appointments.length === 1 ? "" : "s"}${disabledOfferingIds.length ? "; disabled Offerings remain available only to these existing appointments." : "."}`,
				appointmentIds: appointments.map((appointment) => appointment.id),
			});
		}
		await tx.delete(serviceProviderLocationOfferingTable).where(eq(serviceProviderLocationOfferingTable.locationId, location.id));
		if (enabled.length) await tx.insert(serviceProviderLocationOfferingTable).values(enabled.map((offeringId) => ({ locationId: location.id, offeringId })));
		return location;
	});
}

export async function setPrimaryPracticeLocation(headers: Headers, serviceSlug: string, locationId: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const location = await db.query.serviceProviderPracticeLocationTable.findFirst({ where: and(eq(serviceProviderPracticeLocationTable.id, locationId), eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId), eq(serviceProviderPracticeLocationTable.isActive, true)) });
	if (!location) throw new Error("Choose an active Practice location.");
	await db.transaction(async (tx) => {
		await tx.update(serviceProviderPracticeLocationTable).set({ isPrimary: false }).where(eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId));
		await tx.update(serviceProviderPracticeLocationTable).set({ isPrimary: true }).where(eq(serviceProviderPracticeLocationTable.id, locationId));
	});
	return { ok: true as const };
}

export async function deactivatePracticeLocation(headers: Headers, serviceSlug: string, locationId: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [location, primary] = await Promise.all([
		db.query.serviceProviderPracticeLocationTable.findFirst({ where: and(eq(serviceProviderPracticeLocationTable.id, locationId), eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId)) }),
		db.query.serviceProviderPracticeLocationTable.findFirst({ where: and(eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId), eq(serviceProviderPracticeLocationTable.isPrimary, true), eq(serviceProviderPracticeLocationTable.isActive, true)) }),
	]);
	if (!location) throw new Error("Practice location not found.");
	if (location.isPrimary || !primary) throw new Error("Choose another active primary Practice location before deactivating this one.");
	await db.transaction(async (tx) => {
		await tx.update(serviceProviderPracticeLocationTable).set({ isActive: false }).where(eq(serviceProviderPracticeLocationTable.id, locationId));
		await tx.update(serviceProviderWeeklyHoursTable).set({ locationId: primary.id }).where(and(eq(serviceProviderWeeklyHoursTable.serviceProviderId, providerId), eq(serviceProviderWeeklyHoursTable.locationId, locationId)));
		await tx.update(serviceProviderDateWiseScheduleTable).set({ locationId: primary.id }).where(and(eq(serviceProviderDateWiseScheduleTable.serviceProviderId, providerId), eq(serviceProviderDateWiseScheduleTable.locationId, locationId)));
		const appointments = await tx.select({ id: serviceProviderAppointmentTable.id }).from(serviceProviderAppointmentTable)
			.where(and(
				eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
				eq(serviceProviderAppointmentTable.locationId, locationId),
				inArray(serviceProviderAppointmentTable.status, ["requested", "pending", "accepted", "confirmed"]),
			));
		if (appointments.length) await tx.insert(serviceProviderAppointmentImpactAlertTable).values({
			serviceProviderId: providerId,
			source: "location",
			message: `Practice location "${location.name}" was deactivated; ${appointments.length} active appointment${appointments.length === 1 ? "" : "s"} still reference it.`,
			appointmentIds: appointments.map((appointment) => appointment.id),
		});
	});
	return { ok: true as const, message: `Schedule windows were reassigned to ${primary.name}. Only that location's enabled Offerings apply to new bookings.` };
}

export async function reactivatePracticeLocation(headers: Headers, serviceSlug: string, locationId: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [updated] = await db.update(serviceProviderPracticeLocationTable).set({ isActive: true })
		.where(and(eq(serviceProviderPracticeLocationTable.id, locationId), eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId)))
		.returning({ id: serviceProviderPracticeLocationTable.id });
	if (!updated) throw new Error("Practice location not found.");
	return { ok: true as const };
}
