import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { createClientSchema, editClientSchema } from "./form";
import type { CreateClientFormValues } from "./form";
import type { ClientMergeDecisionInput } from "./server";
import {
	archiveClient,
	createAndLinkClientFromAppointment,
	createClient,
	findLikelyClients,
	getClient,
	getClientProfile,
	getClientMergeHistory,
	linkAppointmentClient,
	listClientAppointments,
	listClientMergeTargets,
	listClients,
	mergeClientProfiles,
	previewClientMerge,
	restoreClient,
	updateClient,
} from "./server";

const clientListFiltersSchema = z.object({
	search: z.string().optional(),
	status: z.enum(["active", "archived", "blocked"]).optional(),
});

const clientIdSchema = z.object({
	clientId: z.string().trim().min(1, "Client id is required."),
});

export const listClientsFn = createServerFn({ method: "GET" })
	.validator(clientListFiltersSchema)
	.handler(async ({ data }) => listClients(getRequest().headers, data));

export const getClientFn = createServerFn({ method: "GET" })
	.handler(async ({ data }) => {
		if (!data || typeof data !== "object" || typeof (data as { id?: unknown }).id !== "string") {
			throw new Error("Client id is required.");
		}
		return getClient(getRequest().headers, (data as { id: string }).id.trim());
	});

export const getClientProfileFn = createServerFn({ method: "GET" })
	.validator(clientIdSchema)
	.handler(async ({ data }) => getClientProfile(getRequest().headers, data.clientId));

const clientAppointmentsSchema = z.object({
	clientId: z.string().trim().min(1),
	view: z.enum(["upcoming", "past", "cancelled", "all"]).default("upcoming"),
	limit: z.number().int().min(1).max(50).default(25),
	cursor: z.string().optional(),
});

export const listClientAppointmentsFn = createServerFn({ method: "GET" })
	.validator(clientAppointmentsSchema)
	.handler(async ({ data }) => listClientAppointments(getRequest().headers, data));

export const listClientMergeTargetsFn = createServerFn({ method: "GET" })
	.validator(z.object({ sourceClientId: z.string().optional(), search: z.string().optional() }))
	.handler(async ({ data }) => listClientMergeTargets(getRequest().headers, data));

export const getClientMergeHistoryFn = createServerFn({ method: "GET" })
	.validator(clientIdSchema)
	.handler(async ({ data }) => {
		const history = await getClientMergeHistory(getRequest().headers, data.clientId);
		return history.map((entry) => ({
			id: entry.id,
			serviceProviderId: entry.serviceProviderId,
			actorUserId: entry.actorUserId,
			sourceClientId: entry.sourceClientId,
			targetClientId: entry.targetClientId,
			idempotencyKey: entry.idempotencyKey,
			sourceSnapshot: JSON.parse(JSON.stringify(entry.sourceSnapshot)),
			targetSnapshot: JSON.parse(JSON.stringify(entry.targetSnapshot)),
			selectedDecisions: JSON.parse(JSON.stringify(entry.selectedDecisions)),
			reassignedAppointmentIds: entry.reassignedAppointmentIds,
			resultingTargetSnapshot: JSON.parse(JSON.stringify(entry.resultingTargetSnapshot)),
			createdAt: entry.createdAt,
			updatedAt: entry.updatedAt,
		}));
	});

const likelyClientSchema = z.object({
	appointmentId: z.string().trim().min(1),
	name: z.string().optional(),
	email: z.string().optional(),
	phone: z.string().optional(),
});

export const findLikelyClientsFn = createServerFn({ method: "GET" })
	.validator(likelyClientSchema)
	.handler(async ({ data }) => findLikelyClients(getRequest().headers, data));

export const createClientFn = createServerFn({ method: "POST" })
	.validator(createClientSchema)
	.handler(async ({ data }) => createClient(getRequest().headers, data));

const appointmentClientSchema = z.object({
	appointmentId: z.string().trim().min(1),
	name: z.string(),
	email: z.string(),
	phone: z.string(),
	status: z.string(),
	internalNotes: z.string(),
});

export const createAndLinkClientFromAppointmentFn = createServerFn({ method: "POST" })
	.validator(appointmentClientSchema)
	.handler(async ({ data }) => {
		const result = await createAndLinkClientFromAppointment(getRequest().headers, data as CreateClientFormValues & { appointmentId: string });
		return {
			client: {
				id: result.client.id,
				name: result.client.name,
				email: result.client.email,
				phone: result.client.phone,
				status: result.client.status,
				internalNotes: result.client.internalNotes,
			},
			appointment: {
				id: result.appointment.id,
				clientId: result.appointment.clientId,
			},
		};
	});

const linkAppointmentClientSchema = z.object({
	appointmentId: z.string().trim().min(1),
	clientId: z.string().trim().min(1),
});

export const linkAppointmentClientFn = createServerFn({ method: "POST" })
	.validator(linkAppointmentClientSchema)
	.handler(async ({ data }) => {
		const result = await linkAppointmentClient(getRequest().headers, data.appointmentId, data.clientId);
		return {
			client: {
				id: result.client.id,
				name: result.client.name,
				email: result.client.email,
				phone: result.client.phone,
				status: result.client.status,
				internalNotes: result.client.internalNotes,
			},
			appointment: {
				id: result.appointment.id,
				clientId: result.appointment.clientId,
			},
		};
	});

export const updateClientFn = createServerFn({ method: "POST" })
	.validator(editClientSchema)
	.handler(async ({ data }) => updateClient(getRequest().headers, data));

export const archiveClientFn = createServerFn({ method: "POST" })
	.validator(clientIdSchema)
	.handler(async ({ data }) => archiveClient(getRequest().headers, data.clientId));

export const restoreClientFn = createServerFn({ method: "POST" })
	.validator(clientIdSchema)
	.handler(async ({ data }) => restoreClient(getRequest().headers, data.clientId));

const mergePreviewSchema = z.object({
	sourceClientId: z.string().trim().min(1),
	targetClientId: z.string().trim().min(1),
});

export const previewClientMergeFn = createServerFn({ method: "GET" })
	.validator(mergePreviewSchema)
	.handler(async ({ data }) => previewClientMerge(getRequest().headers, data));

const mergeClientProfilesSchema = z.object({
	sourceClientId: z.string().trim().min(1),
	targetClientId: z.string().trim().min(1),
	sourceUpdatedAt: z.union([z.string().min(1), z.date()]),
	targetUpdatedAt: z.union([z.string().min(1), z.date()]),
	idempotencyKey: z.string().trim().min(1).max(120),
	fields: z.record(z.string(), z.enum(["target", "source"])).optional(),
	acknowledgedFields: z.array(z.enum(["name", "email", "phone", "internalNotes"])).optional(),
	responses: z.record(z.string(), z.enum(["target", "source"])).optional(),
	acknowledgedResponses: z.array(z.string()).optional(),
	linkedUser: z.enum(["none", "keep-target", "transfer-source"]).optional(),
});

export const mergeClientProfilesFn = createServerFn({ method: "POST" })
	.validator(mergeClientProfilesSchema)
	.handler(async ({ data }) => mergeClientProfiles(getRequest().headers, data as unknown as ClientMergeDecisionInput));
