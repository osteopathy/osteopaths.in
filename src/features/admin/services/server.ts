import { and, asc, count, desc, eq, inArray } from "drizzle-orm";
import { db } from "#/db";
import {
	organizationInvitationTable,
	organizationMemberTable,
	organizationTable,
	organizationTeamMemberTable,
	organizationTeamTable,
	serviceAuditLogTable,
	serviceProviderTable,
	serviceSpecializationTable,
	serviceStatDefinitionTable,
	serviceTable,
	userApplicationTable,
	userTable,
} from "#/db/schema";
import type {
	ApplicationReviewMode,
	DefaultOffering,
	OnboardingFieldOverrides,
	PracticeSettingOption,
	ServiceAuditAction,
	ServiceStatus,
} from "#/db/schema";
import { validateDefaultOffering, validatePracticeSettings } from "./service-settings";
import { normalizeOverrides, validateOverrides } from "#/features/osteopathy/onboarding-overrides";
import { requireAdmin } from "../access.server";
import { canHardDelete, resolveTransition, requiresReason, slugify, type LifecycleAction } from "./lifecycle";

type DatabaseExecutor = Pick<typeof db, "query" | "insert" | "update" | "delete" | "select">;

export type AdminServiceRow = {
	id: string;
	name: string;
	slug: string;
	description: string;
	status: ServiceStatus;
	applicationReviewMode: ApplicationReviewMode;
	organizationId: string | null;
	onboardingFieldOverrides: OnboardingFieldOverrides;
	defaultOffering: DefaultOffering | null;
	practiceSettings: PracticeSettingOption[];
	providerCount: number;
	applicationCount: number;
	specializationCount: number;
	statDefinitionCount: number;
	createdAt: Date;
	updatedAt: Date;
};

export type AdminServiceAuditEntry = {
	id: string;
	actorUserId: string;
	actorName: string | null;
	actorEmail: string | null;
	action: ServiceAuditAction;
	reason: string | null;
	beforeStatus: ServiceStatus | null;
	afterStatus: ServiceStatus | null;
	createdAt: Date;
};

export type AdminServiceDetails = {
	service: AdminServiceRow;
	canHardDelete: boolean;
	specializations: Array<typeof serviceSpecializationTable.$inferSelect>;
	statDefinitions: Array<typeof serviceStatDefinitionTable.$inferSelect>;
	auditLog: AdminServiceAuditEntry[];
};

async function usageCounts(executor: DatabaseExecutor, serviceId: string) {
	const [[providerRow], [applicationRow]] = await Promise.all([
		executor.select({ value: count() }).from(serviceProviderTable).where(eq(serviceProviderTable.serviceId, serviceId)),
		executor.select({ value: count() }).from(userApplicationTable).where(eq(userApplicationTable.serviceId, serviceId)),
	]);
	return { providerCount: Number(providerRow?.value ?? 0), applicationCount: Number(applicationRow?.value ?? 0) };
}

async function usageCountsForMany(serviceIds: string[]) {
	const empty = new Map<string, { providerCount: number; applicationCount: number; specializationCount: number; statDefinitionCount: number }>();
	if (!serviceIds.length) return empty;
	const [providerRows, applicationRows, specializationRows, statRows] = await Promise.all([
		db.select({ serviceId: serviceProviderTable.serviceId, value: count() }).from(serviceProviderTable).where(inArray(serviceProviderTable.serviceId, serviceIds)).groupBy(serviceProviderTable.serviceId),
		db.select({ serviceId: userApplicationTable.serviceId, value: count() }).from(userApplicationTable).where(inArray(userApplicationTable.serviceId, serviceIds)).groupBy(userApplicationTable.serviceId),
		db.select({ serviceId: serviceSpecializationTable.serviceId, value: count() }).from(serviceSpecializationTable).where(inArray(serviceSpecializationTable.serviceId, serviceIds)).groupBy(serviceSpecializationTable.serviceId),
		db.select({ serviceId: serviceStatDefinitionTable.serviceId, value: count() }).from(serviceStatDefinitionTable).where(inArray(serviceStatDefinitionTable.serviceId, serviceIds)).groupBy(serviceStatDefinitionTable.serviceId),
	]);
	for (const serviceId of serviceIds) {
		empty.set(serviceId, { providerCount: 0, applicationCount: 0, specializationCount: 0, statDefinitionCount: 0 });
	}
	for (const row of providerRows) empty.get(row.serviceId)!.providerCount = Number(row.value);
	for (const row of applicationRows) empty.get(row.serviceId)!.applicationCount = Number(row.value);
	for (const row of specializationRows) empty.get(row.serviceId)!.specializationCount = Number(row.value);
	for (const row of statRows) empty.get(row.serviceId)!.statDefinitionCount = Number(row.value);
	return empty;
}

async function writeAuditLog(
	tx: DatabaseExecutor,
	entry: {
		actorUserId: string;
		serviceId: string;
		action: ServiceAuditAction;
		reason?: string | null;
		beforeStatus?: ServiceStatus | null;
		afterStatus?: ServiceStatus | null;
	},
) {
	if (requiresReason(entry.action) && !entry.reason?.trim()) {
		throw new Error(`A reason is required to ${entry.action} a Service.`);
	}
	await tx.insert(serviceAuditLogTable).values({
		actorUserId: entry.actorUserId,
		serviceId: entry.serviceId,
		action: entry.action,
		reason: entry.reason?.trim() || null,
		beforeStatus: entry.beforeStatus ?? null,
		afterStatus: entry.afterStatus ?? null,
	});
}

export async function listAdminServices(headers: Headers): Promise<AdminServiceRow[]> {
	await requireAdmin(headers);
	const services = await db.select().from(serviceTable).orderBy(asc(serviceTable.name));
	const counts = await usageCountsForMany(services.map((service) => service.id));
	return services.map((service) => {
		const usage = counts.get(service.id) ?? { providerCount: 0, applicationCount: 0, specializationCount: 0, statDefinitionCount: 0 };
		return { ...service, ...usage };
	});
}

export async function getAdminServiceDetails(headers: Headers, serviceId: string): Promise<AdminServiceDetails> {
	await requireAdmin(headers);
	const service = await db.query.serviceTable.findFirst({ where: eq(serviceTable.id, serviceId) });
	if (!service) throw new Error("Service not found.");

	const [specializations, statDefinitions, usage, auditRows] = await Promise.all([
		db.query.serviceSpecializationTable.findMany({
			where: eq(serviceSpecializationTable.serviceId, serviceId),
			orderBy: [asc(serviceSpecializationTable.sortOrder), asc(serviceSpecializationTable.label)],
		}),
		db.query.serviceStatDefinitionTable.findMany({
			where: eq(serviceStatDefinitionTable.serviceId, serviceId),
			orderBy: [asc(serviceStatDefinitionTable.sortOrder), asc(serviceStatDefinitionTable.label)],
		}),
		usageCounts(db, serviceId),
		db
			.select({
				id: serviceAuditLogTable.id,
				actorUserId: serviceAuditLogTable.actorUserId,
				actorName: userTable.name,
				actorEmail: userTable.email,
				action: serviceAuditLogTable.action,
				reason: serviceAuditLogTable.reason,
				beforeStatus: serviceAuditLogTable.beforeStatus,
				afterStatus: serviceAuditLogTable.afterStatus,
				createdAt: serviceAuditLogTable.createdAt,
			})
			.from(serviceAuditLogTable)
			.leftJoin(userTable, eq(userTable.id, serviceAuditLogTable.actorUserId))
			.where(eq(serviceAuditLogTable.serviceId, serviceId))
			.orderBy(desc(serviceAuditLogTable.createdAt))
			.limit(100),
	]);

	return {
		service: {
			...service,
			providerCount: usage.providerCount,
			applicationCount: usage.applicationCount,
			specializationCount: specializations.length,
			statDefinitionCount: statDefinitions.length,
		},
		canHardDelete: canHardDelete(usage.providerCount, usage.applicationCount),
		specializations,
		statDefinitions,
		auditLog: auditRows.map((row) => ({
			...row,
			beforeStatus: row.beforeStatus as ServiceStatus | null,
			afterStatus: row.afterStatus as ServiceStatus | null,
		})),
	};
}

export async function createService(
	headers: Headers,
	data: { name: string; slug: string; description: string },
) {
	const admin = await requireAdmin(headers);
	const name = data.name.trim();
	const slug = slugify(data.slug);
	const description = data.description.trim();
	if (!name) throw new Error("Name is required.");
	if (!description) throw new Error("Description is required.");

	return db.transaction(async (tx) => {
		const existingService = await tx.query.serviceTable.findFirst({ where: eq(serviceTable.slug, slug) });
		if (existingService) throw new Error(`A Service with slug "${slug}" already exists.`);
		const existingOrg = await tx.query.organizationTable.findFirst({ where: eq(organizationTable.slug, slug) });
		if (existingOrg) throw new Error(`An organization with slug "${slug}" already exists.`);

		const [organization] = await tx
			.insert(organizationTable)
			.values({ name, slug, createdAt: new Date() })
			.returning();
		if (!organization) throw new Error("Unable to create the Service's organization.");

		const [team] = await tx
			.insert(organizationTeamTable)
			.values({ name, organizationId: organization.id, createdAt: new Date() })
			.returning();
		if (!team) throw new Error("Unable to create the Service's default team.");

		const [service] = await tx
			.insert(serviceTable)
			.values({ name, slug, description, status: "draft", organizationId: organization.id })
			.returning();
		if (!service) throw new Error("Unable to create the Service.");

		await writeAuditLog(tx, {
			actorUserId: admin.id,
			serviceId: service.id,
			action: "create",
			beforeStatus: null,
			afterStatus: "draft",
		});

		return service;
	});
}

export async function updateService(
	headers: Headers,
	data: { serviceId: string; name: string; description: string; applicationReviewMode: ApplicationReviewMode; reason?: string },
) {
	const admin = await requireAdmin(headers);
	const name = data.name.trim();
	const description = data.description.trim();
	if (!name) throw new Error("Name is required.");
	if (!description) throw new Error("Description is required.");

	return db.transaction(async (tx) => {
		const service = await tx.query.serviceTable.findFirst({ where: eq(serviceTable.id, data.serviceId) });
		if (!service) throw new Error("Service not found.");

		const [updated] = await tx
			.update(serviceTable)
			.set({ name, description, applicationReviewMode: data.applicationReviewMode })
			.where(eq(serviceTable.id, data.serviceId))
			.returning();

		await writeAuditLog(tx, {
			actorUserId: admin.id,
			serviceId: service.id,
			action: "update",
			reason: data.reason,
		});

		return updated;
	});
}

export async function updateServiceOnboardingFields(
	headers: Headers,
	data: { serviceId: string; overrides: unknown; reason?: string },
) {
	const admin = await requireAdmin(headers);
	const problem = validateOverrides(data.overrides);
	if (problem) throw new Error(problem);
	const overrides = normalizeOverrides(data.overrides);

	return db.transaction(async (tx) => {
		const service = await tx.query.serviceTable.findFirst({ where: eq(serviceTable.id, data.serviceId) });
		if (!service) throw new Error("Service not found.");

		const [updated] = await tx
			.update(serviceTable)
			.set({ onboardingFieldOverrides: overrides })
			.where(eq(serviceTable.id, data.serviceId))
			.returning();

		await writeAuditLog(tx, {
			actorUserId: admin.id,
			serviceId: service.id,
			action: "update",
			reason: data.reason,
		});

		return updated;
	});
}

export async function updateServiceDefaults(
	headers: Headers,
	data: { serviceId: string; defaultOffering: DefaultOffering | null; practiceSettings: PracticeSettingOption[]; reason?: string },
) {
	const admin = await requireAdmin(headers);
	const problem = validateDefaultOffering(data.defaultOffering) ?? validatePracticeSettings(data.practiceSettings);
	if (problem) throw new Error(problem);

	return db.transaction(async (tx) => {
		const service = await tx.query.serviceTable.findFirst({ where: eq(serviceTable.id, data.serviceId) });
		if (!service) throw new Error("Service not found.");

		const [updated] = await tx
			.update(serviceTable)
			.set({
				defaultOffering: data.defaultOffering && { ...data.defaultOffering, name: data.defaultOffering.name.trim() },
				practiceSettings: data.practiceSettings.map(({ value, label }) => ({ value, label: label.trim() })),
			})
			.where(eq(serviceTable.id, data.serviceId))
			.returning();

		await writeAuditLog(tx, {
			actorUserId: admin.id,
			serviceId: service.id,
			action: "update",
			reason: data.reason,
		});

		return updated;
	});
}

export async function transitionServiceStatus(
	headers: Headers,
	data: { serviceId: string; action: LifecycleAction; reason?: string },
) {
	const admin = await requireAdmin(headers);

	return db.transaction(async (tx) => {
		const service = await tx.query.serviceTable.findFirst({ where: eq(serviceTable.id, data.serviceId) });
		if (!service) throw new Error("Service not found.");

		const { nextStatus, auditAction } = resolveTransition(data.action, service.status as ServiceStatus);

		const [updated] = await tx
			.update(serviceTable)
			.set({ status: nextStatus })
			.where(eq(serviceTable.id, data.serviceId))
			.returning();

		if (data.action === "deactivate") {
			// Cascades to unlist every provider under the Service from the
			// public/directory view without touching any other data. Providers
			// already "unlisted"/"private" are left exactly as they are.
			await tx
				.update(serviceProviderTable)
				.set({ visibilityType: "unlisted" })
				.where(and(eq(serviceProviderTable.serviceId, data.serviceId), eq(serviceProviderTable.visibilityType, "public")));
		}

		await writeAuditLog(tx, {
			actorUserId: admin.id,
			serviceId: service.id,
			action: auditAction,
			reason: data.reason,
			beforeStatus: service.status as ServiceStatus,
			afterStatus: nextStatus,
		});

		return updated;
	});
}

export async function deleteService(headers: Headers, data: { serviceId: string; reason: string }) {
	const admin = await requireAdmin(headers);

	return db.transaction(async (tx) => {
		const service = await tx.query.serviceTable.findFirst({ where: eq(serviceTable.id, data.serviceId) });
		if (!service) throw new Error("Service not found.");

		// Read the usage counts through `tx`, not the module-level `db`, so the
		// check is part of this transaction. libsql's write transactions begin
		// with BEGIN IMMEDIATE (see drizzle-orm/libsql), which grabs the SQLite
		// write lock as soon as the transaction starts — so no other write
		// transaction (e.g. a concurrent onboarding completing and inserting a
		// serviceProviderTable row) can commit between this check and the
		// delete below. Querying via `db` instead would run outside that lock
		// and could observe a zero count that a concurrent writer then
		// invalidates before this transaction's deletes commit.
		const usage = await usageCounts(tx, data.serviceId);
		if (!canHardDelete(usage.providerCount, usage.applicationCount)) {
			throw new Error("This Service still has providers or onboarding applications; retire or deactivate it instead.");
		}

		await writeAuditLog(tx, {
			actorUserId: admin.id,
			serviceId: service.id,
			action: "delete",
			reason: data.reason,
			beforeStatus: service.status as ServiceStatus,
			afterStatus: null,
		});

		await tx.delete(serviceSpecializationTable).where(eq(serviceSpecializationTable.serviceId, data.serviceId));
		await tx.delete(serviceStatDefinitionTable).where(eq(serviceStatDefinitionTable.serviceId, data.serviceId));
		await tx.delete(serviceTable).where(eq(serviceTable.id, data.serviceId));

		if (service.organizationId) {
			const teams = await tx.query.organizationTeamTable.findMany({
				where: eq(organizationTeamTable.organizationId, service.organizationId),
				columns: { id: true },
			});
			const teamIds = teams.map((team) => team.id);
			if (teamIds.length > 0) {
				await tx.delete(organizationTeamMemberTable).where(inArray(organizationTeamMemberTable.teamId, teamIds));
			}
			await tx.delete(organizationMemberTable).where(eq(organizationMemberTable.organizationId, service.organizationId));
			await tx.delete(organizationInvitationTable).where(eq(organizationInvitationTable.organizationId, service.organizationId));
			await tx.delete(organizationTeamTable).where(eq(organizationTeamTable.organizationId, service.organizationId));
			await tx.delete(organizationTable).where(eq(organizationTable.id, service.organizationId));
		}

		return { removed: true };
	});
}

export async function addServiceSpecialization(
	headers: Headers,
	data: { serviceId: string; key: string; label: string; description?: string; sortOrder?: number },
) {
	const admin = await requireAdmin(headers);
	const label = data.label.trim();
	const key = slugify(data.key || label);
	if (!label) throw new Error("Label is required.");

	return db.transaction(async (tx) => {
		const service = await tx.query.serviceTable.findFirst({ where: eq(serviceTable.id, data.serviceId) });
		if (!service) throw new Error("Service not found.");

		const [created] = await tx
			.insert(serviceSpecializationTable)
			.values({
				serviceId: data.serviceId,
				key,
				label,
				description: data.description?.trim() || null,
				sortOrder: data.sortOrder ?? 0,
			})
			.returning();

		await writeAuditLog(tx, { actorUserId: admin.id, serviceId: data.serviceId, action: "update" });

		return created;
	});
}

export async function updateServiceSpecialization(
	headers: Headers,
	data: { specializationId: string; key: string; label: string; description?: string; sortOrder?: number },
) {
	const admin = await requireAdmin(headers);
	const label = data.label.trim();
	const key = slugify(data.key || label);
	if (!label) throw new Error("Label is required.");

	return db.transaction(async (tx) => {
		const existing = await tx.query.serviceSpecializationTable.findFirst({ where: eq(serviceSpecializationTable.id, data.specializationId) });
		if (!existing) throw new Error("Specialization not found.");

		const [updated] = await tx
			.update(serviceSpecializationTable)
			.set({ key, label, description: data.description?.trim() || null, sortOrder: data.sortOrder ?? existing.sortOrder })
			.where(eq(serviceSpecializationTable.id, data.specializationId))
			.returning();

		await writeAuditLog(tx, { actorUserId: admin.id, serviceId: existing.serviceId, action: "update" });

		return updated;
	});
}

export async function addServiceStatDefinition(
	headers: Headers,
	data: { serviceId: string; key: string; label: string; description?: string; sortOrder?: number },
) {
	const admin = await requireAdmin(headers);
	const label = data.label.trim();
	const key = slugify(data.key || label);
	if (!label) throw new Error("Label is required.");

	return db.transaction(async (tx) => {
		const service = await tx.query.serviceTable.findFirst({ where: eq(serviceTable.id, data.serviceId) });
		if (!service) throw new Error("Service not found.");

		const [created] = await tx
			.insert(serviceStatDefinitionTable)
			.values({
				serviceId: data.serviceId,
				key,
				label,
				description: data.description?.trim() || null,
				sortOrder: data.sortOrder ?? 0,
			})
			.returning();

		await writeAuditLog(tx, { actorUserId: admin.id, serviceId: data.serviceId, action: "update" });

		return created;
	});
}

export async function updateServiceStatDefinition(
	headers: Headers,
	data: { statDefinitionId: string; key: string; label: string; description?: string; sortOrder?: number },
) {
	const admin = await requireAdmin(headers);
	const label = data.label.trim();
	const key = slugify(data.key || label);
	if (!label) throw new Error("Label is required.");

	return db.transaction(async (tx) => {
		const existing = await tx.query.serviceStatDefinitionTable.findFirst({ where: eq(serviceStatDefinitionTable.id, data.statDefinitionId) });
		if (!existing) throw new Error("Stat definition not found.");

		const [updated] = await tx
			.update(serviceStatDefinitionTable)
			.set({ key, label, description: data.description?.trim() || null, sortOrder: data.sortOrder ?? existing.sortOrder })
			.where(eq(serviceStatDefinitionTable.id, data.statDefinitionId))
			.returning();

		await writeAuditLog(tx, { actorUserId: admin.id, serviceId: existing.serviceId, action: "update" });

		return updated;
	});
}
