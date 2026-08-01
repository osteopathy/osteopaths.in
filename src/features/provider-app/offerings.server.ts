import { and, asc, eq } from "drizzle-orm";
import { requireOsteopathyProvider } from "./provider-access.server";

export type OfferingInput = {
	name: string;
	description?: string;
	durationMinutes?: string | number;
	price?: string | number;
	currency?: string;
	sortOrder?: string | number;
};

export type OfferingRecord = {
	id: string;
	name: string;
	description: string | null;
	durationMinutes: number;
	price: number;
	currency: string;
	sortOrder: number;
};

export function normalizeOfferingInput(input: OfferingInput) {
	const name = input.name?.trim();
	if (!name) {
		throw new Error("Offering name is required.");
	}

	const durationMinutes = Number(input.durationMinutes ?? 0);
	const price = Number(input.price ?? 0);
	const currency = (input.currency ?? "INR").trim().toUpperCase();
	const sortOrder = Number(input.sortOrder ?? 0);

	return {
		name,
		description: input.description?.trim() || null,
		durationMinutes: Number.isFinite(durationMinutes) ? durationMinutes : 0,
		price: Number.isFinite(price) ? price : 0,
		currency: currency || "INR",
		sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
	};
}

export async function listOfferings(headers: Headers): Promise<OfferingRecord[]> {
	const { providerId } = await requireOsteopathyProvider(headers);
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
			currency: serviceProviderOfferingTable.currency,
			sortOrder: serviceProviderOfferingTable.sortOrder,
		})
		.from(serviceProviderOfferingTable)
		.where(eq(serviceProviderOfferingTable.serviceProviderId, providerId))
		.orderBy(asc(serviceProviderOfferingTable.sortOrder), asc(serviceProviderOfferingTable.name));
}

export async function createOffering(headers: Headers, input: OfferingInput): Promise<OfferingRecord> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const normalized = normalizeOfferingInput(input);
	const [{ db }, { serviceProviderOfferingTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const [created] = await db
		.insert(serviceProviderOfferingTable)
		.values({
			serviceProviderId: providerId,
			...normalized,
		})
		.returning({
			id: serviceProviderOfferingTable.id,
			name: serviceProviderOfferingTable.name,
			description: serviceProviderOfferingTable.description,
			durationMinutes: serviceProviderOfferingTable.durationMinutes,
			price: serviceProviderOfferingTable.price,
			currency: serviceProviderOfferingTable.currency,
			sortOrder: serviceProviderOfferingTable.sortOrder,
		});

	if (!created) {
		throw new Error("Unable to create offering.");
	}

	return created;
}

export async function updateOffering(headers: Headers, id: string, input: OfferingInput): Promise<OfferingRecord> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const normalized = normalizeOfferingInput(input);
	const [{ db }, { serviceProviderOfferingTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const [updated] = await db
		.update(serviceProviderOfferingTable)
		.set(normalized)
		.where(and(eq(serviceProviderOfferingTable.id, id), eq(serviceProviderOfferingTable.serviceProviderId, providerId)))
		.returning({
			id: serviceProviderOfferingTable.id,
			name: serviceProviderOfferingTable.name,
			description: serviceProviderOfferingTable.description,
			durationMinutes: serviceProviderOfferingTable.durationMinutes,
			price: serviceProviderOfferingTable.price,
			currency: serviceProviderOfferingTable.currency,
			sortOrder: serviceProviderOfferingTable.sortOrder,
		});

	if (!updated) {
		throw new Error("Offering not found.");
	}

	return updated;
}

export async function deleteOffering(headers: Headers, id: string): Promise<void> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const [{ db }, { serviceProviderOfferingTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const result = await db
		.delete(serviceProviderOfferingTable)
		.where(and(eq(serviceProviderOfferingTable.id, id), eq(serviceProviderOfferingTable.serviceProviderId, providerId)));

	if (result.rowsAffected === 0) {
		throw new Error("Offering not found.");
	}
}
