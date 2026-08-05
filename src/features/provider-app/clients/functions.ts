import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { clientSchema } from "./form";
import {
	archiveClient,
	createClient,
	getClient,
	listClients,
	restoreClient,
	updateClient,
} from "./server";
import { z } from "zod";

const clientListFiltersSchema = z.object({
	search: z.string().optional(),
	status: z.enum(["active", "archived", "blocked"]).optional(),
});

const clientIdSchema = z.object({
	clientId: z.string().trim().min(1, "Client id is required."),
});

const updateClientSchema = z.object({
	id: z.string().trim().min(1, "Client id is required."),
	name: z.string().trim().min(2, "Client name must be at least 2 characters."),
	email: z.string().optional(),
	phone: z.string().optional(),
	status: z.enum(["active", "archived", "blocked"]).optional(),
	internalNotes: z.string().optional(),
});

function requireClientId(data: unknown): string {
	if (!data || typeof data !== "object") {
		throw new Error("Client id is required.");
	}
	const { clientId } = data as { clientId?: unknown };
	if (typeof clientId !== "string" || !clientId.trim()) {
		throw new Error("Client id is required.");
	}
	return clientId.trim();
}

export const listClientsFn = createServerFn({ method: "GET" }).validator(clientListFiltersSchema).handler(async ({ data }) => {
	const request = getRequest();
	const filters = data && typeof data === "object" ? (data as Record<string, unknown>) : {};
	const search = typeof filters.search === "string" ? filters.search : undefined;
	const status = filters.status === "active" || filters.status === "archived" || filters.status === "blocked"
		? filters.status
		: undefined;
	return listClients(request.headers, { search, status });
});

export const getClientFn = createServerFn({ method: "GET" }).handler(async ({ data }) => {
	const request = getRequest();
	if (!data || typeof data !== "object") {
		throw new Error("Client id is required.");
	}
	const { id } = data as { id?: string };
	if (typeof id !== "string" || !id.trim()) {
		throw new Error("Client id is required.");
	}
	return getClient(request.headers, id.trim());
});

export const createClientFn = createServerFn({ method: "POST" }).validator(clientSchema).handler(async ({ data }) => {
	const request = getRequest();
	return createClient(request.headers, data);
});

export const updateClientFn = createServerFn({ method: "POST" }).validator(updateClientSchema).handler(async ({ data }) => {
	const request = getRequest();
	return updateClient(request.headers, data);
});

export const archiveClientFn = createServerFn({ method: "POST" }).validator(clientIdSchema).handler(async ({ data }) => {
	const request = getRequest();
	return archiveClient(request.headers, requireClientId(data));
});

export const restoreClientFn = createServerFn({ method: "POST" }).validator(clientIdSchema).handler(async ({ data }) => {
	const request = getRequest();
	return restoreClient(request.headers, requireClientId(data));
});
