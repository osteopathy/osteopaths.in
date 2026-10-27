import { and, asc, eq, inArray } from "drizzle-orm";
import { requireOsteopathyProvider } from "../provider-access.server";

const activeAppointmentStatuses = ["requested", "pending", "accepted", "confirmed"] as const;

export function planOfferingDeletion(activeAppointmentIds: string[], offeringName: string) {
	if (!activeAppointmentIds.length) {
		return { canDelete: true as const };
	}

	const count = activeAppointmentIds.length;
	return {
		canDelete: false as const,
		message: `Offering "${offeringName}" could not be deleted because ${count} active appointment${count === 1 ? "" : "s"} still reference it. It has been disabled for future bookings.`,
		alert: {
			message: `Offering "${offeringName}" was disabled for future bookings because ${count} active appointment${count === 1 ? "" : "s"} still reference it.`,
			appointmentIds: activeAppointmentIds,
		},
	};
}
export type OfferingInput = {
	name: string;
	description?: string;
	durationMinutes?: string | number;
	price?: string | number;
	isPriceSharedByProvider?: boolean;
	currency?: string;
	sortOrder?: string | number;
	paymentTiming?: string;
};

export type OfferingRecord = {
	id: string;
	name: string;
	description: string | null;
	durationMinutes: number;
	price: number;
	isPriceSharedByProvider: boolean;
	currency: string;
	sortOrder: number;
	paymentTiming: "before_session" | "after_session" | null;
};

export function normalizeOfferingInput(input: OfferingInput) {
	const name = input.name?.trim();
	if (!name) {
		throw new Error("Offering name is required.");
	}

	const durationMinutes = Number(input.durationMinutes ?? 0);
	if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
		throw new Error("Offering duration must be more than 0 minutes.");
	}
	const price = Number(input.price ?? 0);
	const currency = (input.currency ?? "INR").trim().toUpperCase();
	const sortOrder = Number(input.sortOrder ?? 0);
	const paymentTiming: "after_session" | null = input.paymentTiming === "after_session" ? "after_session" : null;

	return {
		name,
		description: input.description?.trim() || null,
		durationMinutes,
		price: Number.isFinite(price) ? price : 0,
		isPriceSharedByProvider: Boolean(input.isPriceSharedByProvider),
		currency: currency || "INR",
		sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
		paymentTiming,
	};
}

export async function listOfferings(headers: Headers, serviceSlug: string): Promise<OfferingRecord[]> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderOfferingTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	return db
		.select({
			id: serviceProviderOfferingTable.id,
			name: serviceProviderOfferingTable.name,
			description: serviceProviderOfferingTable.description,
			durationMinutes: serviceProviderOfferingTable.durationMinutes,
			price: serviceProviderOfferingTable.price,
			isPriceSharedByProvider: serviceProviderOfferingTable.isPriceSharedByProvider,
			currency: serviceProviderOfferingTable.currency,
			sortOrder: serviceProviderOfferingTable.sortOrder,
			paymentTiming: serviceProviderOfferingTable.paymentTiming,
		})
		.from(serviceProviderOfferingTable)
		.where(eq(serviceProviderOfferingTable.serviceProviderId, providerId))
		.orderBy(asc(serviceProviderOfferingTable.sortOrder), asc(serviceProviderOfferingTable.name));
}

export async function createOffering(headers: Headers, serviceSlug: string, input: OfferingInput): Promise<OfferingRecord> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const normalized = normalizeOfferingInput(input);
	const [{ db }, { serviceProviderOfferingTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const [created] = await db
		.insert(serviceProviderOfferingTable)
		.values({ serviceProviderId: providerId, ...normalized })
		.returning({
			id: serviceProviderOfferingTable.id,
			name: serviceProviderOfferingTable.name,
			description: serviceProviderOfferingTable.description,
			durationMinutes: serviceProviderOfferingTable.durationMinutes,
			price: serviceProviderOfferingTable.price,
			isPriceSharedByProvider: serviceProviderOfferingTable.isPriceSharedByProvider,
			currency: serviceProviderOfferingTable.currency,
			sortOrder: serviceProviderOfferingTable.sortOrder,
			paymentTiming: serviceProviderOfferingTable.paymentTiming,
		});

	if (!created) {
		throw new Error("Unable to create offering.");
	}

	return created;
}

export async function updateOffering(headers: Headers, serviceSlug: string, id: string, input: OfferingInput): Promise<OfferingRecord> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const normalized = normalizeOfferingInput(input);
	const [{ db }, {
		serviceProviderAppointmentImpactAlertTable,
		serviceProviderAppointmentTable,
		serviceProviderOfferingTable,
		serviceProviderTable,
	}] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	return db.transaction(async (transaction) => {
		const existing = await transaction.query.serviceProviderOfferingTable.findFirst({
			where: and(eq(serviceProviderOfferingTable.id, id), eq(serviceProviderOfferingTable.serviceProviderId, providerId)),
		});
		if (!existing) throw new Error("Offering not found.");
		const [updated] = await transaction
			.update(serviceProviderOfferingTable)
			.set(normalized)
			.where(eq(serviceProviderOfferingTable.id, id))
			.returning();
		if (!updated) throw new Error("Unable to update Offering.");
		if (updated.durationMinutes !== existing.durationMinutes) {
			const provider = await transaction.query.serviceProviderTable.findFirst({
				where: eq(serviceProviderTable.id, providerId),
			});
			if (!provider) throw new Error("Provider not found.");
			const { recalculateOfferingAppointmentDurations } = await import("../appointments/server");
			await recalculateOfferingAppointmentDurations(transaction, provider, updated);
		} else {
			const detailsChanged = (
				updated.name !== existing.name
				|| updated.description !== existing.description
				|| updated.price !== existing.price
				|| updated.currency !== existing.currency
				|| updated.sortOrder !== existing.sortOrder
			);
			if (detailsChanged) {
				const activeAppointments = await transaction.select({ id: serviceProviderAppointmentTable.id })
					.from(serviceProviderAppointmentTable)
					.where(and(
						eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
						eq(serviceProviderAppointmentTable.offeringId, updated.id),
						inArray(serviceProviderAppointmentTable.status, activeAppointmentStatuses),
					));
				if (activeAppointments.length) {
					await transaction.insert(serviceProviderAppointmentImpactAlertTable).values({
						serviceProviderId: providerId,
						source: "offering",
						message: `Offering details changed for ${activeAppointments.length} active appointment${activeAppointments.length === 1 ? "" : "s"}.`,
						appointmentIds: activeAppointments.map((appointment) => appointment.id),
					});
				}
			}
		}
		return {
			id: updated.id,
			name: updated.name,
			description: updated.description,
			durationMinutes: updated.durationMinutes,
			price: updated.price,
			isPriceSharedByProvider: updated.isPriceSharedByProvider,
			currency: updated.currency,
			sortOrder: updated.sortOrder,
			paymentTiming: updated.paymentTiming,
		};
	});
}

export async function deleteOffering(headers: Headers, serviceSlug: string, id: string): Promise<void> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, {
		serviceProviderAppointmentImpactAlertTable,
		serviceProviderAppointmentTable,
		serviceProviderLocationOfferingTable,
		serviceProviderOfferingTable,
	}] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const plan = await db.transaction(async (transaction) => {
		const offering = await transaction.query.serviceProviderOfferingTable.findFirst({
			where: and(
				eq(serviceProviderOfferingTable.id, id),
				eq(serviceProviderOfferingTable.serviceProviderId, providerId),
			),
		});
		if (!offering) throw new Error("Offering not found.");

		const activeAppointments = await transaction
			.select({ id: serviceProviderAppointmentTable.id })
			.from(serviceProviderAppointmentTable)
			.where(and(
				eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
				eq(serviceProviderAppointmentTable.offeringId, offering.id),
				inArray(serviceProviderAppointmentTable.status, activeAppointmentStatuses),
			));
		const deletionPlan = planOfferingDeletion(
			activeAppointments.map((appointment) => appointment.id),
			offering.name,
		);
		if (!deletionPlan.canDelete) {
			await transaction
				.delete(serviceProviderLocationOfferingTable)
				.where(eq(serviceProviderLocationOfferingTable.offeringId, offering.id));
			await transaction.insert(serviceProviderAppointmentImpactAlertTable).values({
				serviceProviderId: providerId,
				source: "offering",
				message: deletionPlan.alert.message,
				appointmentIds: deletionPlan.alert.appointmentIds,
			});
			return deletionPlan;
		}

		await transaction
			.delete(serviceProviderOfferingTable)
			.where(eq(serviceProviderOfferingTable.id, offering.id));
		return deletionPlan;
	});

	if (!plan.canDelete) {
		throw new Error(plan.message);
	}
}
