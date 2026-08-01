import { and, asc, eq, like } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";
import { requireOsteopathyProvider } from "./provider-access.server";
import type { ClientFormInput } from "./clients.form";

export type ClientRecord = InferSelectModel<typeof import("#/db/schema").serviceProviderClientTable>;

export type ClientListFilters = {
	search?: string;
	status?: "active" | "archived" | "blocked";
};

export function normalizeClientInput(input: ClientFormInput) {
	const name = input.name?.trim();
	if (!name) {
		throw new Error("Client name is required.");
	}

	return {
		name,
		email: input.email?.trim() || null,
		phone: input.phone?.trim() || null,
		internalNotes: input.internalNotes?.trim() || null,
		status: input.status === "blocked" ? "blocked" : "active" as const,
	};
}

export function normalizeClientUpdateInput(input: ClientFormInput & { status?: "active" | "archived" | "blocked" }) {
	const base = normalizeClientInput(input);
	return {
		...base,
		status: input.status === "archived" ? "archived" : base.status,
	};
}

export async function listClients(headers: Headers, filters: ClientListFilters = {}) {
	const { providerId } = await requireOsteopathyProvider(headers);
	const [{ db }, { serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const whereClauses = [eq(serviceProviderClientTable.serviceProviderId, providerId)];
	const normalizedStatus = filters.status ?? "active";
	if (normalizedStatus !== "active") {
		whereClauses.push(eq(serviceProviderClientTable.status, normalizedStatus));
	} else {
		whereClauses.push(eq(serviceProviderClientTable.status, "active"));
	}

	const search = filters.search?.trim();
	if (search) {
		whereClauses.push(
			and(
				like(serviceProviderClientTable.name, `%${search}%`),
			),
		);
	}

	return db.query.serviceProviderClientTable.findMany({
		where: and(...whereClauses),
		orderBy: [asc(serviceProviderClientTable.name)],
	});
}

export async function getClient(headers: Headers, id: string) {
	const { providerId } = await requireOsteopathyProvider(headers);
	const [{ db }, { serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const client = await db.query.serviceProviderClientTable.findFirst({
		where: and(eq(serviceProviderClientTable.id, id), eq(serviceProviderClientTable.serviceProviderId, providerId)),
	});
	if (!client) throw new Error("Client not found.");
	return client;
}

export async function createClient(headers: Headers, input: ClientFormInput) {
	const { providerId } = await requireOsteopathyProvider(headers);
	const normalized = normalizeClientInput(input);
	const [{ db }, { serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const [created] = await db.insert(serviceProviderClientTable).values({
		serviceProviderId: providerId,
		...normalized,
	}).returning();

	if (!created) throw new Error("Unable to create client.");
	return created;
}

export async function updateClient(headers: Headers, input: ClientFormInput & { id: string; status?: "active" | "archived" | "blocked" }) {
	const { providerId } = await requireOsteopathyProvider(headers);
	const normalized = normalizeClientUpdateInput(input);
	const [{ db }, { serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const [updated] = await db.update(serviceProviderClientTable)
		.set(normalized)
		.where(and(eq(serviceProviderClientTable.id, input.id), eq(serviceProviderClientTable.serviceProviderId, providerId)))
		.returning();

	if (!updated) throw new Error("Client not found.");
	return updated;
}

export async function archiveClient(headers: Headers, clientId: string) {
	const { providerId } = await requireOsteopathyProvider(headers);
	const [{ db }, { serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const [updated] = await db.update(serviceProviderClientTable)
		.set({ status: "archived" })
		.where(and(eq(serviceProviderClientTable.id, clientId), eq(serviceProviderClientTable.serviceProviderId, providerId)))
		.returning();

	if (!updated) throw new Error("Client not found.");
	return updated;
}

export async function restoreClient(headers: Headers, clientId: string) {
	const { providerId } = await requireOsteopathyProvider(headers);
	const [{ db }, { serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const [updated] = await db.update(serviceProviderClientTable)
		.set({ status: "active" })
		.where(and(eq(serviceProviderClientTable.id, clientId), eq(serviceProviderClientTable.serviceProviderId, providerId)))
		.returning();

	if (!updated) throw new Error("Client not found.");
	return updated;
}
