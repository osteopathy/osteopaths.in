import {
	and,
	asc,
	desc,
	eq,
	gt,
	inArray,
	isNull,
	like,
	lt,
	lte,
	ne,
	notInArray,
	or,
} from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";
import { requireOsteopathyProvider } from "../provider-access.server";
import type { CreateClientFormValues, EditClientFormValues } from "./form";

export type ClientRecord = InferSelectModel<typeof import("#/db/schema").serviceProviderClientTable>;

export type ClientListFilters = {
	search?: string;
	status?: "active" | "archived" | "blocked";
};

export type ClientProfile = Pick<ClientRecord, "id" | "name" | "email" | "phone" | "status" | "internalNotes">;
export type ClientAppointmentView = "upcoming" | "past" | "cancelled" | "all";
export type ClientMergeField = "name" | "email" | "phone" | "internalNotes";
export type ClientAppointmentSummary = {
	id: string;
	startAt: Date;
	endAt: Date;
	status: AppointmentStatus;
	offering: { id: string; name: string } | null;
	notes: string | null;
};
export type ClientAppointmentsPage = {
	items: ClientAppointmentSummary[];
	nextCursor: string | null;
};
export type AppointmentStatus = "requested" | "pending" | "accepted" | "confirmed" | "rejected" | "withdrawn" | "cancelled" | "completed" | "no-show";

export type ClientMergeDecisionInput = {
	sourceClientId: string;
	targetClientId: string;
	sourceUpdatedAt: string | Date;
	targetUpdatedAt: string | Date;
	idempotencyKey: string;
	fields?: Partial<Record<ClientMergeField, "target" | "source">>;
	acknowledgedFields?: ClientMergeField[];
	responses?: Record<string, "target" | "source">;
	acknowledgedResponses?: string[];
	linkedUser?: "none" | "keep-target" | "transfer-source";
	decisions?: {
		fields?: Partial<Record<ClientMergeField, "target" | "source">>;
		acknowledgedFields?: ClientMergeField[];
		responses?: Record<string, "target" | "source">;
		acknowledgedResponses?: string[];
		linkedUser?: "none" | "keep-target" | "transfer-source";
	};
};

export type ClientMergePreview = {
	source: ClientProfile & { updatedAt: Date; linkedUserState: "linked" | "unlinked" };
	target: ClientProfile & { updatedAt: Date; linkedUserState: "linked" | "unlinked" };
	sourceUpdatedAt: Date;
	targetUpdatedAt: Date;
	conflicts: {
		fields: Array<{ field: ClientMergeField; kind: "one-sided" | "different" }>;
		responses: Array<{
			fieldId: string;
			label: string;
			kind: "one-sided" | "different";
			sourceValue: string;
			targetValue: string;
		}>;
		linkedUser: boolean;
		linkedUserRelation: "none" | "source-only" | "target-only" | "same" | "different";
	};
	counts: {
		sourceAppointments: number;
		targetAppointments: number;
		sourceReviews: number;
		targetReviews: number;
		sourceResponses: number;
		targetResponses: number;
	};
};

export type ClientMergeResult = {
	mergeId: string;
	sourceClientId: string;
	targetClientId: string;
	reassignedAppointmentIds: string[];
	target: ClientProfile;
	source: ClientProfile;
};

export function normalizeClientPhone(phone: string | null | undefined) {
	return phone?.replace(/\D/g, "") ?? "";
}

export function normalizeClientName(name: string | null | undefined) {
	return name?.trim().replace(/\s+/g, " ").toLocaleLowerCase() ?? "";
}

export function normalizeClientEmail(email: string | null | undefined) {
	return email?.trim().toLocaleLowerCase() ?? "";
}

export function normalizeClientInput(input: CreateClientFormValues) {
	const name = input.name?.trim();
	if (!name) {
		throw new Error("Client name is required.");
	}

	return {
		name,
		email: input.email?.trim() || null,
		phone: input.phone?.trim() || null,
		normalizedPhone: normalizeClientPhone(input.phone) || null,
		internalNotes: input.internalNotes?.trim() || null,
		status: (input.status === "blocked" ? "blocked" : "active") as "active" | "blocked",
	};
}

export function normalizeClientUpdateInput(input: EditClientFormValues) {
	const base = normalizeClientInput(input);
	return {
		...base,
		status: (input.status === "archived" ? "archived" : base.status) as "active" | "archived" | "blocked",
	};
}

export async function listClients(headers: Headers, serviceSlug: string, filters: ClientListFilters = {}) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const whereClauses = [eq(serviceProviderClientTable.serviceProviderId, providerId)];
	const normalizedStatus = filters.status ?? "active";
	whereClauses.push(eq(serviceProviderClientTable.status, normalizedStatus));

	const search = filters.search?.trim();
	if (search) {
		const searchClause = or(
			like(serviceProviderClientTable.name, `%${search}%`),
			like(serviceProviderClientTable.phone, `%${search}%`),
		);
		if (searchClause) whereClauses.push(searchClause);
	}

	return db.query.serviceProviderClientTable.findMany({
		where: and(...whereClauses),
		orderBy: [asc(serviceProviderClientTable.name)],
	});
}

export async function getClient(headers: Headers, serviceSlug: string, id: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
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

export async function getClientProfile(headers: Headers, serviceSlug: string, id: string): Promise<ClientProfile> {
	const client = await getClient(headers, serviceSlug, id);
	return {
		id: client.id,
		name: client.name,
		email: client.email,
		phone: client.phone,
		status: client.status,
		internalNotes: client.internalNotes,
	};
}

export async function listClientAppointments(
	headers: Headers, serviceSlug: string, input: { clientId: string; view?: ClientAppointmentView; limit?: number; cursor?: string },
): Promise<ClientAppointmentsPage> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderAppointmentTable, serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);
	const client = await db.query.serviceProviderClientTable.findFirst({
		where: and(eq(serviceProviderClientTable.id, input.clientId), eq(serviceProviderClientTable.serviceProviderId, providerId)),
	});
	if (!client) throw new Error("Client not found.");
	const view = input.view ?? "upcoming";
	const requestedLimit = input.limit ?? 25;
	const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(Math.trunc(requestedLimit), 1), 50) : 25;
	const now = new Date();
	const activeStatuses: AppointmentStatus[] = ["requested", "pending", "accepted", "confirmed"];
	const cancelledStatuses: AppointmentStatus[] = ["cancelled", "rejected", "withdrawn"];
	const direction = view === "upcoming" ? "asc" : "desc";
	const cursor = decodeAppointmentCursor(input.cursor, view, direction);
	const whereClauses = [
		eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
		eq(serviceProviderAppointmentTable.clientId, input.clientId),
	];
	if (view === "upcoming") {
		whereClauses.push(
			gt(serviceProviderAppointmentTable.startAt, now),
			inArray(serviceProviderAppointmentTable.status, activeStatuses),
		);
	} else if (view === "past") {
		whereClauses.push(
			lte(serviceProviderAppointmentTable.endAt, now),
			notInArray(serviceProviderAppointmentTable.status, cancelledStatuses),
		);
	} else if (view === "cancelled") {
		whereClauses.push(inArray(serviceProviderAppointmentTable.status, cancelledStatuses));
	}
	if (cursor) {
		const sameTime = eq(serviceProviderAppointmentTable.startAt, new Date(cursor.startAt));
		const after = direction === "asc"
			? gt(serviceProviderAppointmentTable.startAt, new Date(cursor.startAt))
			: lt(serviceProviderAppointmentTable.startAt, new Date(cursor.startAt));
		const sameTimeAfter = direction === "asc"
			? gt(serviceProviderAppointmentTable.id, cursor.id)
			: lt(serviceProviderAppointmentTable.id, cursor.id);
		const tieBreak = and(sameTime, sameTimeAfter);
		const cursorClause = tieBreak ? or(after, tieBreak) : after;
		if (cursorClause) whereClauses.push(cursorClause);
	}

	const rows = await db.query.serviceProviderAppointmentTable.findMany({
		where: and(...whereClauses),
		columns: {
			id: true,
			startAt: true,
			endAt: true,
			status: true,
			notes: true,
			offeringId: true,
		},
		with: { offering: { columns: { id: true, name: true } } },
		orderBy: direction === "asc"
			? [asc(serviceProviderAppointmentTable.startAt), asc(serviceProviderAppointmentTable.id)]
			: [desc(serviceProviderAppointmentTable.startAt), desc(serviceProviderAppointmentTable.id)],
		limit: limit + 1,
	});
	const hasNext = rows.length > limit;
	const page = hasNext ? rows.slice(0, limit) : rows;
	const last = page.at(-1);
	return {
		items: page.map((appointment) => ({
			id: appointment.id,
			startAt: appointment.startAt,
			endAt: appointment.endAt,
			status: appointment.status,
			offering: appointment.offering
				? {
					id: (Array.isArray(appointment.offering) ? appointment.offering[0] : appointment.offering).id,
					name: (Array.isArray(appointment.offering) ? appointment.offering[0] : appointment.offering).name,
				}
				: null,
			notes: appointment.notes,
		})),
		nextCursor: hasNext && last ? encodeAppointmentCursor({ view, direction, startAt: last.startAt.getTime(), id: last.id }) : null,
	};
}

export type LikelyClientMatch = {
	client: Pick<ClientRecord, "id" | "name" | "email" | "phone" | "status">;
	signals: Array<"phone" | "email" | "name">;
	strength: "strong" | "review";
};

export async function findLikelyClients(
	headers: Headers, serviceSlug: string, input: { appointmentId: string; name?: string; email?: string; phone?: string },
): Promise<LikelyClientMatch[]> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderAppointmentTable, serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);
	const appointment = await db.query.serviceProviderAppointmentTable.findFirst({
		where: and(
			eq(serviceProviderAppointmentTable.id, input.appointmentId),
			eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
		),
		columns: { id: true, clientId: true },
	});
	if (!appointment) throw new Error("Appointment not found.");
	if (appointment.clientId) throw new Error("Appointment already linked.");

	const name = normalizeClientName(input.name);
	const email = normalizeClientEmail(input.email);
	const phone = normalizeClientPhone(input.phone);
	if (!phone && !email) return [];

	const clients = await db.query.serviceProviderClientTable.findMany({
		where: eq(serviceProviderClientTable.serviceProviderId, providerId),
		columns: { id: true, name: true, email: true, phone: true, status: true, normalizedPhone: true },
		orderBy: [asc(serviceProviderClientTable.name)],
	});
	const matches: LikelyClientMatch[] = [];
	for (const client of clients) {
		const phoneMatch = Boolean(phone && (client.normalizedPhone || normalizeClientPhone(client.phone)) === phone);
		const emailMatch = Boolean(email && normalizeClientEmail(client.email) === email);
		const nameMatch = Boolean(name && normalizeClientName(client.name) === name);
		if (phoneMatch) {
			matches.push({ client, signals: ["phone"], strength: "strong" });
			continue;
		}
		if (emailMatch && nameMatch) {
			matches.push({ client, signals: ["email", "name"], strength: "strong" });
			continue;
		}
		if (emailMatch) {
			matches.push({ client, signals: ["email"], strength: "review" });
		}
	}
	return matches;
}

export async function listClientMergeTargets(
	headers: Headers, serviceSlug: string, input: string | { sourceClientId?: string; search?: string } = "",
): Promise<ClientProfile[]> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderClientTable, serviceProviderClientMergeTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);
	const mergedSources = await db.query.serviceProviderClientMergeTable.findMany({
		where: eq(serviceProviderClientMergeTable.serviceProviderId, providerId),
		columns: { sourceClientId: true },
	});
	const mergedIds = new Set(mergedSources.map((merge) => merge.sourceClientId));
	const sourceClientId = typeof input === "string" ? undefined : input.sourceClientId?.trim();
	const normalizedSearch = (typeof input === "string" ? input : input.search ?? "").trim().toLocaleLowerCase();
	const clients = await db.query.serviceProviderClientTable.findMany({
		where: and(eq(serviceProviderClientTable.serviceProviderId, providerId), eq(serviceProviderClientTable.status, "active")),
		orderBy: [asc(serviceProviderClientTable.name)],
	});
	return clients
		.filter((client) => !mergedIds.has(client.id) && client.id !== sourceClientId)
		.filter((client) => !normalizedSearch || [client.name, client.email, client.phone].some((value) => value?.toLocaleLowerCase().includes(normalizedSearch)))
		.map(toClientProfile);
}

function toClientProfile(client: ClientRecord): ClientProfile {
	return {
		id: client.id,
		name: client.name,
		email: client.email,
		phone: client.phone,
		status: client.status,
		internalNotes: client.internalNotes,
	};
}

function mergeScalarValue(client: ClientRecord, field: ClientMergeField) {
	if (field === "name") return normalizeClientName(client.name);
	if (field === "email") return normalizeClientEmail(client.email);
	if (field === "phone") return normalizeClientPhone(client.phone);
	return client.internalNotes?.trim() ?? "";
}

function responseValue(response: {
	selectedOptionIds: string[];
	valueText: string | null;
	valueNumber: number | null;
	valueDate: string | null;
	valueBoolean: boolean | null;
	note: string | null;
}) {
	return JSON.stringify({
		selectedOptionIds: [...response.selectedOptionIds].sort(),
		valueText: response.valueText?.trim() ?? null,
		valueNumber: response.valueNumber,
		valueDate: response.valueDate,
		valueBoolean: response.valueBoolean,
		note: response.note?.trim() ?? null,
	});
}

function responseDisplayValue(response: {
	selectedOptionIds: string[];
	valueText: string | null;
	valueNumber: number | null;
	valueDate: string | null;
	valueBoolean: boolean | null;
	note: string | null;
}) {
	const values = [
		response.selectedOptionIds.length ? `Options: ${response.selectedOptionIds.join(", ")}` : "",
		response.valueText ?? "",
		response.valueNumber === null ? "" : String(response.valueNumber),
		response.valueDate ?? "",
		response.valueBoolean === null ? "" : response.valueBoolean ? "Yes" : "No",
		response.note ? `Note: ${response.note}` : "",
	].filter(Boolean);
	return values.join(" · ") || "Empty response";
}

async function getMergeClients(
	queryDb: typeof import("#/db").db,
	providerId: string,
	sourceClientId: string,
	targetClientId: string,
) {
	const { serviceProviderClientTable, serviceProviderClientMergeTable } = await import("#/db/schema");
	if (sourceClientId === targetClientId) throw new Error("Choose two different clients.");
	const [source, target] = await Promise.all([
		queryDb.query.serviceProviderClientTable.findFirst({
			where: and(eq(serviceProviderClientTable.id, sourceClientId), eq(serviceProviderClientTable.serviceProviderId, providerId)),
		}),
		queryDb.query.serviceProviderClientTable.findFirst({
			where: and(eq(serviceProviderClientTable.id, targetClientId), eq(serviceProviderClientTable.serviceProviderId, providerId)),
		}),
	]);
	if (!source || !target) throw new Error("Client not found.");
	if (source.status === "blocked") throw new Error("The source client is blocked.");
	if (target.status !== "active") throw new Error("The target client must be active.");
	const priorMerge = await queryDb.query.serviceProviderClientMergeTable.findFirst({
		where: and(
			eq(serviceProviderClientMergeTable.serviceProviderId, providerId),
			eq(serviceProviderClientMergeTable.sourceClientId, sourceClientId),
		),
		columns: { id: true },
	});
	if (priorMerge) throw new Error("This client has already been merged.");
	return { source, target };
}

export async function previewClientMerge(
	headers: Headers, serviceSlug: string, input: { sourceClientId: string; targetClientId: string },
): Promise<ClientMergePreview> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, {
		serviceProviderAppointmentTable,
		serviceProviderClientFieldTable,
		serviceProviderClientResponseTable,
		serviceProviderClientReviewTable,
	}] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);
	const { source, target } = await getMergeClients(db, providerId, input.sourceClientId, input.targetClientId);
	const [sourceResponses, targetResponses, providerFields, sourceAppointments, targetAppointments, sourceReviews, targetReviews] = await Promise.all([
		db.query.serviceProviderClientResponseTable.findMany({ where: and(eq(serviceProviderClientResponseTable.serviceProviderId, providerId), eq(serviceProviderClientResponseTable.clientId, source.id)) }),
		db.query.serviceProviderClientResponseTable.findMany({ where: and(eq(serviceProviderClientResponseTable.serviceProviderId, providerId), eq(serviceProviderClientResponseTable.clientId, target.id)) }),
		db.query.serviceProviderClientFieldTable.findMany({ where: eq(serviceProviderClientFieldTable.serviceProviderId, providerId), columns: { id: true, label: true } }),
		db.query.serviceProviderAppointmentTable.findMany({ where: and(eq(serviceProviderAppointmentTable.serviceProviderId, providerId), eq(serviceProviderAppointmentTable.clientId, source.id)), columns: { id: true } }),
		db.query.serviceProviderAppointmentTable.findMany({ where: and(eq(serviceProviderAppointmentTable.serviceProviderId, providerId), eq(serviceProviderAppointmentTable.clientId, target.id)), columns: { id: true } }),
		db.query.serviceProviderClientReviewTable.findMany({ where: and(eq(serviceProviderClientReviewTable.serviceProviderId, providerId), eq(serviceProviderClientReviewTable.clientId, source.id)), columns: { id: true } }),
		db.query.serviceProviderClientReviewTable.findMany({ where: and(eq(serviceProviderClientReviewTable.serviceProviderId, providerId), eq(serviceProviderClientReviewTable.clientId, target.id)), columns: { id: true } }),
	]);
	const fields: Array<{ field: ClientMergeField; kind: "one-sided" | "different" }> = [];
	for (const field of ["name", "email", "phone", "internalNotes"] as const) {
		const sourceValue = mergeScalarValue(source, field);
		const targetValue = mergeScalarValue(target, field);
		if (sourceValue && targetValue && sourceValue !== targetValue) fields.push({ field, kind: "different" });
		else if (sourceValue || targetValue) fields.push({ field, kind: "one-sided" });
	}
	const sourceByField = new Map(sourceResponses.map((response) => [response.fieldId, response]));
	const targetByField = new Map(targetResponses.map((response) => [response.fieldId, response]));
	const fieldLabels = new Map(providerFields.map((field) => [field.id, field.label]));
	const responseConflicts: ClientMergePreview["conflicts"]["responses"] = [];
	for (const fieldId of new Set([...sourceByField.keys(), ...targetByField.keys()])) {
		const sourceResponse = sourceByField.get(fieldId);
		const targetResponse = targetByField.get(fieldId);
		if (!sourceResponse || !targetResponse) {
			responseConflicts.push({
				fieldId,
				label: fieldLabels.get(fieldId) ?? fieldId,
				kind: "one-sided",
				sourceValue: sourceResponse ? responseDisplayValue(sourceResponse) : "",
				targetValue: targetResponse ? responseDisplayValue(targetResponse) : "",
			});
		} else if (responseValue(sourceResponse) !== responseValue(targetResponse)) {
			responseConflicts.push({
				fieldId,
				label: fieldLabels.get(fieldId) ?? fieldId,
				kind: "different",
				sourceValue: responseDisplayValue(sourceResponse),
				targetValue: responseDisplayValue(targetResponse),
			});
		}
	}
	return {
		source: { ...toClientProfile(source), updatedAt: source.updatedAt, linkedUserState: source.linkedUserId ? "linked" : "unlinked" },
		target: { ...toClientProfile(target), updatedAt: target.updatedAt, linkedUserState: target.linkedUserId ? "linked" : "unlinked" },
		sourceUpdatedAt: source.updatedAt,
		targetUpdatedAt: target.updatedAt,
		conflicts: {
			fields,
			responses: responseConflicts,
			linkedUser: Boolean(source.linkedUserId && target.linkedUserId && source.linkedUserId !== target.linkedUserId) ||
				Boolean((source.linkedUserId && !target.linkedUserId) || (!source.linkedUserId && target.linkedUserId)),
			linkedUserRelation: source.linkedUserId && target.linkedUserId
				? source.linkedUserId === target.linkedUserId ? "same" : "different"
				: source.linkedUserId ? "source-only" : target.linkedUserId ? "target-only" : "none",
		},
		counts: {
			sourceAppointments: sourceAppointments.length,
			targetAppointments: targetAppointments.length,
			sourceReviews: sourceReviews.length,
			targetReviews: targetReviews.length,
			sourceResponses: sourceResponses.length,
			targetResponses: targetResponses.length,
		},
	};
}

export const getClientMergePreview = previewClientMerge;

export async function getClientMergeHistory(headers: Headers, serviceSlug: string, clientId: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderClientMergeTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);
	return db.query.serviceProviderClientMergeTable.findMany({
		where: and(
			eq(serviceProviderClientMergeTable.serviceProviderId, providerId),
			or(
				eq(serviceProviderClientMergeTable.sourceClientId, clientId),
				eq(serviceProviderClientMergeTable.targetClientId, clientId),
			),
		),
		orderBy: [desc(serviceProviderClientMergeTable.createdAt)],
	});
}

function asDate(value: string | Date) {
	const date = value instanceof Date ? value : new Date(value);
	if (!Number.isFinite(date.getTime())) throw new Error("Merge preview timestamps are invalid.");
	return date;
}

function clientSnapshot(client: ClientRecord) {
	return {
		id: client.id,
		serviceProviderId: client.serviceProviderId,
		linkedUserId: client.linkedUserId,
		name: client.name,
		email: client.email,
		phone: client.phone,
		normalizedPhone: client.normalizedPhone,
		status: client.status,
		internalNotes: client.internalNotes,
		metadata: client.metadata,
		createdAt: client.createdAt,
		updatedAt: client.updatedAt,
	};
}

function mergeDecisions(input: ClientMergeDecisionInput) {
	return {
		fields: input.decisions?.fields ?? input.fields ?? {},
		acknowledgedFields: new Set(input.decisions?.acknowledgedFields ?? input.acknowledgedFields ?? []),
		responses: input.decisions?.responses ?? input.responses ?? {},
		acknowledgedResponses: new Set(input.decisions?.acknowledgedResponses ?? input.acknowledgedResponses ?? []),
		linkedUser: input.decisions?.linkedUser ?? input.linkedUser,
	};
}

function selectedScalarValue(
	source: ClientRecord,
	target: ClientRecord,
	field: ClientMergeField,
	decision: "target" | "source" | undefined,
	acknowledged: Set<ClientMergeField>,
) {
	const sourceValue = source[field] as string | null;
	const targetValue = target[field] as string | null;
	const sourceNormalized = mergeScalarValue(source, field);
	const targetNormalized = mergeScalarValue(target, field);
	if (!sourceNormalized && !targetNormalized) return targetValue;
	if (sourceNormalized === targetNormalized) return targetValue || sourceValue;
	if (!decision && !acknowledged.has(field)) throw new Error(`Resolve the ${field} conflict before merging.`);
	if (!decision && sourceNormalized && !targetNormalized) return sourceValue;
	if (!decision && targetNormalized && !sourceNormalized) return targetValue;
	if (decision === "source" && !sourceNormalized) throw new Error(`The source ${field} is empty.`);
	if (decision === "target" && !targetNormalized) throw new Error(`The target ${field} is empty.`);
	return decision === "source" ? sourceValue : targetValue;
}

export async function mergeClientProfiles(headers: Headers, serviceSlug: string, input: ClientMergeDecisionInput): Promise<ClientMergeResult> {
	const { userId, providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const idempotencyKey = input.idempotencyKey.trim();
	if (!idempotencyKey || idempotencyKey.length > 120) throw new Error("A valid merge idempotency key is required.");
	const sourceUpdatedAt = asDate(input.sourceUpdatedAt);
	const targetUpdatedAt = asDate(input.targetUpdatedAt);
	const decisions = mergeDecisions(input);
	const [{ db }, {
		serviceProviderAppointmentTable,
		serviceProviderClientMergeTable,
		serviceProviderClientResponseTable,
		serviceProviderClientReviewTable,
		serviceProviderClientTable,
	}] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	return db.transaction(async (transaction) => {
		const existing = await transaction.query.serviceProviderClientMergeTable.findFirst({
			where: and(eq(serviceProviderClientMergeTable.serviceProviderId, providerId), eq(serviceProviderClientMergeTable.idempotencyKey, idempotencyKey)),
		});
		if (existing) {
			const target = await transaction.query.serviceProviderClientTable.findFirst({
				where: and(eq(serviceProviderClientTable.id, existing.targetClientId), eq(serviceProviderClientTable.serviceProviderId, providerId)),
			});
			const source = await transaction.query.serviceProviderClientTable.findFirst({
				where: and(eq(serviceProviderClientTable.id, existing.sourceClientId), eq(serviceProviderClientTable.serviceProviderId, providerId)),
			});
			if (!target || !source) throw new Error("Client not found.");
			return {
				mergeId: existing.id,
				sourceClientId: existing.sourceClientId,
				targetClientId: existing.targetClientId,
				reassignedAppointmentIds: existing.reassignedAppointmentIds,
				target: toClientProfile(target),
				source: toClientProfile(source),
			};
		}

		if (input.sourceClientId === input.targetClientId) throw new Error("Choose two different clients.");
		const [source, target] = await Promise.all([
			transaction.query.serviceProviderClientTable.findFirst({
				where: and(eq(serviceProviderClientTable.id, input.sourceClientId), eq(serviceProviderClientTable.serviceProviderId, providerId)),
			}),
			transaction.query.serviceProviderClientTable.findFirst({
				where: and(eq(serviceProviderClientTable.id, input.targetClientId), eq(serviceProviderClientTable.serviceProviderId, providerId)),
			}),
		]);
		if (!source || !target) throw new Error("Client not found.");
		if (source.status === "blocked") throw new Error("The source client is blocked.");
		if (target.status !== "active") throw new Error("The target client must be active.");
		const priorMerge = await transaction.query.serviceProviderClientMergeTable.findFirst({
			where: and(
				eq(serviceProviderClientMergeTable.serviceProviderId, providerId),
				eq(serviceProviderClientMergeTable.sourceClientId, source.id),
			),
			columns: { id: true },
		});
		if (priorMerge) throw new Error("This client has already been merged.");
		if (source.updatedAt.getTime() !== sourceUpdatedAt.getTime() || target.updatedAt.getTime() !== targetUpdatedAt.getTime()) {
			throw new Error("Client details changed. Refresh the merge review and try again.");
		}
		const sourceResponses = await transaction.query.serviceProviderClientResponseTable.findMany({
			where: and(eq(serviceProviderClientResponseTable.serviceProviderId, providerId), eq(serviceProviderClientResponseTable.clientId, source.id)),
		});
		const targetResponses = await transaction.query.serviceProviderClientResponseTable.findMany({
			where: and(eq(serviceProviderClientResponseTable.serviceProviderId, providerId), eq(serviceProviderClientResponseTable.clientId, target.id)),
		});
		const sourceByField = new Map(sourceResponses.map((response) => [response.fieldId, response]));
		const targetByField = new Map(targetResponses.map((response) => [response.fieldId, response]));
		const sourcePhone = normalizeClientPhone(source.phone);
		const targetPhone = normalizeClientPhone(target.phone);
		const finalPhone = selectedScalarValue(source, target, "phone", decisions.fields.phone, decisions.acknowledgedFields);
		const normalizedFinalPhone = normalizeClientPhone(finalPhone);
		if (normalizedFinalPhone && normalizedFinalPhone !== sourcePhone && normalizedFinalPhone !== targetPhone) {
			const collision = await transaction.query.serviceProviderClientTable.findFirst({
				where: and(
					eq(serviceProviderClientTable.serviceProviderId, providerId),
					eq(serviceProviderClientTable.normalizedPhone, normalizedFinalPhone),
					ne(serviceProviderClientTable.id, source.id),
					ne(serviceProviderClientTable.id, target.id),
				),
				columns: { id: true },
			});
			if (collision) throw new Error("The selected phone number belongs to another client.");
		}

		let linkedUserId = target.linkedUserId;
		if (!decisions.linkedUser) throw new Error("Choose how to handle the linked User before merging.");
		if (source.linkedUserId && target.linkedUserId && source.linkedUserId !== target.linkedUserId) {
			throw new Error("The clients are linked to different Users.");
		}
		if (source.linkedUserId && target.linkedUserId) {
			if (decisions.linkedUser !== "keep-target") throw new Error("Confirm keeping the target linked User before merging.");
		} else if (source.linkedUserId && !target.linkedUserId) {
			if (decisions.linkedUser !== "transfer-source") throw new Error("Confirm transferring the linked User before merging.");
			linkedUserId = source.linkedUserId;
		} else if (!source.linkedUserId && target.linkedUserId && decisions.linkedUser !== "keep-target") {
			throw new Error("Confirm keeping the target linked User before merging.");
		} else if (!source.linkedUserId && !target.linkedUserId && decisions.linkedUser !== "none") {
			throw new Error("The linked User decision is invalid.");
		}
		if (linkedUserId) {
			const thirdLinkedProfile = await transaction.query.serviceProviderClientTable.findFirst({
				where: and(
					eq(serviceProviderClientTable.serviceProviderId, providerId),
					eq(serviceProviderClientTable.linkedUserId, linkedUserId),
					ne(serviceProviderClientTable.id, source.id),
					ne(serviceProviderClientTable.id, target.id),
				),
				columns: { id: true },
			});
			if (thirdLinkedProfile) throw new Error("This User is already linked to another client for this provider.");
		}

		const selectedFields = {
			name: selectedScalarValue(source, target, "name", decisions.fields.name, decisions.acknowledgedFields) ?? target.name,
			email: selectedScalarValue(source, target, "email", decisions.fields.email, decisions.acknowledgedFields),
			phone: finalPhone,
			internalNotes: selectedScalarValue(source, target, "internalNotes", decisions.fields.internalNotes, decisions.acknowledgedFields),
		};
		for (const fieldId of new Set([...sourceByField.keys(), ...targetByField.keys()])) {
			const sourceResponse = sourceByField.get(fieldId);
			const targetResponse = targetByField.get(fieldId);
			if (!sourceResponse) {
				if (targetResponse && !decisions.responses[fieldId] && !decisions.acknowledgedResponses.has(fieldId)) {
					throw new Error(`Acknowledge the response for field ${fieldId} before merging.`);
				}
				continue;
			}
			if (!targetResponse) {
				if (!decisions.responses[fieldId] && !decisions.acknowledgedResponses.has(fieldId)) {
					throw new Error(`Acknowledge the response for field ${fieldId} before merging.`);
				}
				await transaction.update(serviceProviderClientResponseTable)
					.set({ clientId: target.id })
					.where(and(eq(serviceProviderClientResponseTable.id, sourceResponse.id), eq(serviceProviderClientResponseTable.clientId, source.id)));
				continue;
			}
			if (responseValue(sourceResponse) === responseValue(targetResponse)) {
				await transaction.delete(serviceProviderClientResponseTable).where(eq(serviceProviderClientResponseTable.id, sourceResponse.id));
				continue;
			}
			const responseDecision = decisions.responses[fieldId];
			if (!responseDecision) throw new Error(`Resolve the response conflict for field ${fieldId} before merging.`);
			if (responseDecision === "source") {
				await transaction.update(serviceProviderClientResponseTable)
					.set({
						selectedOptionIds: sourceResponse.selectedOptionIds,
						valueText: sourceResponse.valueText,
						valueNumber: sourceResponse.valueNumber,
						valueDate: sourceResponse.valueDate,
						valueBoolean: sourceResponse.valueBoolean,
						note: sourceResponse.note,
					})
					.where(eq(serviceProviderClientResponseTable.id, targetResponse.id));
			}
			await transaction.delete(serviceProviderClientResponseTable).where(eq(serviceProviderClientResponseTable.id, sourceResponse.id));
		}

		const sourceAppointments = await transaction.query.serviceProviderAppointmentTable.findMany({
			where: and(eq(serviceProviderAppointmentTable.serviceProviderId, providerId), eq(serviceProviderAppointmentTable.clientId, source.id)),
			columns: { id: true },
		});
		const reassignedAppointmentIds = sourceAppointments.map((appointment) => appointment.id);
		if (reassignedAppointmentIds.length) {
			await transaction.update(serviceProviderAppointmentTable)
				.set({ clientId: target.id })
				.where(and(eq(serviceProviderAppointmentTable.serviceProviderId, providerId), eq(serviceProviderAppointmentTable.clientId, source.id)));
		}
		await transaction.update(serviceProviderClientReviewTable)
			.set({ clientId: target.id })
			.where(and(eq(serviceProviderClientReviewTable.serviceProviderId, providerId), eq(serviceProviderClientReviewTable.clientId, source.id)));
		const [archivedSource] = await transaction.update(serviceProviderClientTable)
			.set({
				status: "archived",
				linkedUserId: null,
				...(normalizedFinalPhone === sourcePhone && targetPhone !== normalizedFinalPhone && source.normalizedPhone
					? { normalizedPhone: null }
					: {}),
				updatedAt: sourceUpdatedAt,
			})
			.where(and(
				eq(serviceProviderClientTable.id, source.id),
				eq(serviceProviderClientTable.serviceProviderId, providerId),
				eq(serviceProviderClientTable.updatedAt, sourceUpdatedAt),
			))
			.returning();
		if (!archivedSource) throw new Error("Client details changed. Refresh the merge review and try again.");
		const [updatedTarget] = await transaction.update(serviceProviderClientTable)
			.set({
				name: selectedFields.name,
				email: selectedFields.email,
				phone: selectedFields.phone,
				normalizedPhone: normalizeClientPhone(selectedFields.phone) || null,
				internalNotes: selectedFields.internalNotes,
				linkedUserId,
			})
			.where(and(
				eq(serviceProviderClientTable.id, target.id),
				eq(serviceProviderClientTable.serviceProviderId, providerId),
				eq(serviceProviderClientTable.updatedAt, targetUpdatedAt),
			))
			.returning();
		if (!updatedTarget) throw new Error("Client details changed. Refresh the merge review and try again.");
		const resultingTargetResponses = await transaction.query.serviceProviderClientResponseTable.findMany({
			where: and(
				eq(serviceProviderClientResponseTable.serviceProviderId, providerId),
				eq(serviceProviderClientResponseTable.clientId, target.id),
			),
		});
		const [history] = await transaction.insert(serviceProviderClientMergeTable).values({
			serviceProviderId: providerId,
			actorUserId: userId,
			sourceClientId: source.id,
			targetClientId: target.id,
			idempotencyKey,
			sourceSnapshot: { ...clientSnapshot(source), responses: sourceResponses },
			targetSnapshot: { ...clientSnapshot(target), responses: targetResponses },
			selectedDecisions: {
				...decisions,
				acknowledgedFields: [...decisions.acknowledgedFields],
				acknowledgedResponses: [...decisions.acknowledgedResponses],
			},
			reassignedAppointmentIds,
			resultingTargetSnapshot: { ...clientSnapshot(updatedTarget), responses: resultingTargetResponses },
		}).returning();
		if (!history) throw new Error("Unable to record the client merge.");
		return {
			mergeId: history.id,
			sourceClientId: source.id,
			targetClientId: target.id,
			reassignedAppointmentIds,
			target: toClientProfile(updatedTarget),
			source: toClientProfile(archivedSource),
		};
	});
}

export const mergeClient = mergeClientProfiles;

type AppointmentCursor = { view: ClientAppointmentView; direction: "asc" | "desc"; startAt: number; id: string };

function encodeAppointmentCursor(cursor: AppointmentCursor) {
	return btoa(JSON.stringify({ v: 1, ...cursor })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeAppointmentCursor(
	value: string | undefined,
	view: ClientAppointmentView,
	direction: "asc" | "desc",
): { startAt: number; id: string } | null {
	if (!value) return null;
	try {
		const decoded = JSON.parse(atob(value.replace(/-/g, "+").replace(/_/g, "/"))) as {
			v?: number;
			view?: ClientAppointmentView;
			direction?: "asc" | "desc";
			startAt?: number;
			id?: string;
		};
		if (decoded.v !== 1 || decoded.view !== view || decoded.direction !== direction || !Number.isFinite(decoded.startAt) || !decoded.id) {
			throw new Error();
		}
		return { startAt: decoded.startAt as number, id: decoded.id };
	} catch {
		throw new Error("Invalid appointment cursor.");
	}
}


export async function findClientByPhone(headers: Headers, serviceSlug: string, phone: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const normalizedPhone = normalizeClientPhone(phone);
	if (!normalizedPhone) return null;

	const [{ db }, { serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);
	const clients = await db.query.serviceProviderClientTable.findMany({
		where: eq(serviceProviderClientTable.serviceProviderId, providerId),
		orderBy: [asc(serviceProviderClientTable.name)],
	});

	return clients.find((client) => (client.normalizedPhone || normalizeClientPhone(client.phone)) === normalizedPhone) ?? null;
}

export async function createClient(headers: Headers, serviceSlug: string, input: CreateClientFormValues) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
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

export async function updateClient(headers: Headers, serviceSlug: string, input: EditClientFormValues) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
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

export async function mergeClients(
	headers: Headers, serviceSlug: string, sourceId: string | ClientMergeDecisionInput,
	targetId?: string,
) {
	if (typeof sourceId !== "string") return mergeClientProfiles(headers, serviceSlug, sourceId);
	void headers;
	void sourceId;
	void targetId;
	throw new Error("Merge review is required before committing a Client profile merge.");
}

export async function linkAppointmentClient(headers: Headers, serviceSlug: string, appointmentId: string, clientId: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderAppointmentTable, serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);
	return db.transaction(async (transaction) => {
		const appointment = await transaction.query.serviceProviderAppointmentTable.findFirst({
			where: and(eq(serviceProviderAppointmentTable.id, appointmentId), eq(serviceProviderAppointmentTable.serviceProviderId, providerId)),
		});
		const client = await transaction.query.serviceProviderClientTable.findFirst({
			where: and(eq(serviceProviderClientTable.id, clientId), eq(serviceProviderClientTable.serviceProviderId, providerId)),
		});
		if (!appointment || !client) throw new Error("Appointment or Client not found.");
		if (appointment.clientId) throw new Error("Appointment already linked.");
		const [updated] = await transaction.update(serviceProviderAppointmentTable)
			.set({ clientId: client.id })
			.where(and(
				eq(serviceProviderAppointmentTable.id, appointment.id),
				eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
				isNull(serviceProviderAppointmentTable.clientId),
			))
			.returning();
		if (!updated) throw new Error("Appointment already linked.");
		return { appointment: updated, client };
	});
}

export async function createAndLinkClientFromAppointment(
	headers: Headers, serviceSlug: string, input: CreateClientFormValues & { appointmentId: string },
) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const normalized = normalizeClientInput(input);
	const [{ db }, { serviceProviderAppointmentTable, serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);
	return db.transaction(async (transaction) => {
		const appointment = await transaction.query.serviceProviderAppointmentTable.findFirst({
			where: and(eq(serviceProviderAppointmentTable.id, input.appointmentId), eq(serviceProviderAppointmentTable.serviceProviderId, providerId)),
		});
		if (!appointment) throw new Error("Appointment not found.");
		if (appointment.clientId) throw new Error("Appointment already linked.");
		const normalizedPhone = normalizeClientPhone(normalized.phone);
		const normalizedEmail = normalizeClientEmail(normalized.email);
		const normalizedName = normalizeClientName(normalized.name);
		const candidates = await transaction.query.serviceProviderClientTable.findMany({
			where: eq(serviceProviderClientTable.serviceProviderId, providerId),
			columns: { id: true, name: true, email: true, phone: true, normalizedPhone: true },
		});
		if (candidates.some((candidate) =>
			Boolean(normalizedPhone && (candidate.normalizedPhone || normalizeClientPhone(candidate.phone)) === normalizedPhone) ||
			Boolean(normalizedEmail && normalizedName && normalizeClientEmail(candidate.email) === normalizedEmail && normalizeClientName(candidate.name) === normalizedName)
		)) {
			throw new Error("A matching Client exists. Review and attach the existing Client.");
		}
		let client: typeof serviceProviderClientTable.$inferSelect | undefined;
		try {
			[client] = await transaction.insert(serviceProviderClientTable).values({ serviceProviderId: providerId, ...normalized }).returning();
		} catch (error) {
			if (normalizedPhone) throw new Error("A matching Client exists. Review and attach the existing Client.");
			throw error;
		}
		if (!client) throw new Error("Unable to create client.");
		const [updated] = await transaction.update(serviceProviderAppointmentTable)
			.set({ clientId: client.id })
			.where(and(
				eq(serviceProviderAppointmentTable.id, appointment.id),
				eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
				isNull(serviceProviderAppointmentTable.clientId),
			))
			.returning();
		if (!updated) throw new Error("Appointment already linked.");
		return { appointment: updated, client };
	});
}

export async function archiveClient(headers: Headers, serviceSlug: string, clientId: string) {
	return setClientStatus(headers, serviceSlug, clientId, "archived");
}

export async function restoreClient(headers: Headers, serviceSlug: string, clientId: string) {
	return setClientStatus(headers, serviceSlug, clientId, "active");
}

async function setClientStatus(headers: Headers, serviceSlug: string, clientId: string, status: "active" | "archived") {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderClientTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const [updated] = await db.update(serviceProviderClientTable)
		.set({ status })
		.where(and(eq(serviceProviderClientTable.id, clientId), eq(serviceProviderClientTable.serviceProviderId, providerId)))
		.returning();

	if (!updated) throw new Error("Client not found.");
	return updated;
}
