import {
	and,
	asc,
	desc,
	eq,
	inArray,
	like,
	count,
	or,
} from "drizzle-orm";
import { db } from "#/db";
import {
	providerPageContentRevisionTable,
	providerPageContentTable,
	serviceProviderAppointmentTable,
	serviceProviderClientMergeTable,
	serviceProviderClientTable,
	serviceProviderDateWiseScheduleTable,
	serviceProviderTable,
	serviceProviderWeeklyHoursTable,
	serviceTable,
	serviceSubscriptionTable,
	userTable,
} from "#/db/schema";
import { requireAdmin } from "../access.server";
import type { adminUserRoleSchema, adminUsersQuerySchema } from "./functions";
import type { z } from "zod";

export type AdminUsersQuery = z.infer<typeof adminUsersQuerySchema>;
export type AdminAppointmentStatus = AdminUsersQuery["appointmentStatus"];
export type AdminUserRole = z.infer<typeof adminUserRoleSchema>;

export type AdminUserRow = {
	id: string;
	name: string;
	email: string;
	phone: string | null;
	role: string | null;
	status: string | null;
	isAnonymous: boolean;
	createdAt: Date;
	services: string[];
	providers: Array<{ id: string; label: string }>;
	appointmentCount: number;
	nextAppointment: AdminAppointmentSummary | null;
	lastAppointment: AdminAppointmentSummary | null;
};

export type AdminAppointmentSummary = {
	id: string;
	startAt: Date;
	status: string;
	provider: string;
	service: string;
	offering: string | null;
};

export type AdminUserDetails = {
	user: Pick<AdminUserRow, "id" | "name" | "email" | "phone" | "role" | "status" | "isAnonymous" | "createdAt">;
	services: Array<{ id: string; name: string; provider: string }>;
	appointments: AdminAppointmentSummary[];
};

type UserRecord = typeof userTable.$inferSelect;

function normalizePage(value: number, pageSize: number) {
	return Math.max(0, Math.floor(value)) * pageSize;
}

function getOrderBy(query: AdminUsersQuery) {
	const primary = query.sort[0];
	if (!primary) return asc(userTable.createdAt);
	const column = {
		name: userTable.name,
		email: userTable.email,
		role: userTable.role,
		status: userTable.status,
		createdAt: userTable.createdAt,
		appointmentCount: userTable.createdAt,
	}[primary.id];
	return primary.desc ? desc(column) : asc(column);
}

async function matchingIds(query: AdminUsersQuery) {
	const [serviceIds, providerIds, appointmentUserIds] = await Promise.all([
		query.serviceId
			? db
					.select({ userId: serviceSubscriptionTable.userId })
					.from(serviceSubscriptionTable)
					.innerJoin(serviceProviderTable, eq(serviceProviderTable.id, serviceSubscriptionTable.serviceProviderId))
					.where(eq(serviceProviderTable.serviceId, query.serviceId))
			: Promise.resolve([]),
		query.providerId
			? db
					.select({ userId: serviceSubscriptionTable.userId })
					.from(serviceSubscriptionTable)
					.where(eq(serviceSubscriptionTable.serviceProviderId, query.providerId))
			: Promise.resolve([]),
		query.appointmentStatus
			? db
					.select({ userId: serviceProviderAppointmentTable.userId })
					.from(serviceProviderAppointmentTable)
					.where(eq(serviceProviderAppointmentTable.status, query.appointmentStatus))
			: Promise.resolve([]),
	]);

	return [
		query.serviceId ? serviceIds.map((row) => row.userId).filter((id): id is string => Boolean(id)) : null,
		query.providerId ? providerIds.map((row) => row.userId).filter((id): id is string => Boolean(id)) : null,
		query.appointmentStatus ? appointmentUserIds.map((row) => row.userId).filter((id): id is string => Boolean(id)) : null,
	] as const;
}

function baseWhere(query: AdminUsersQuery, ids: readonly (string[] | null)[]) {
	const clauses = [] as ReturnType<typeof eq>[];
	const search = query.search?.trim();
	if (search) {
		const searchClause = or(
			like(userTable.name, `%${search}%`),
			like(userTable.email, `%${search}%`),
			like(userTable.phone, `%${search}%`),
		);
		if (searchClause) clauses.push(searchClause as ReturnType<typeof eq>);
	}
	if (query.role) clauses.push(eq(userTable.role, query.role));
	if (query.status) clauses.push(eq(userTable.status, query.status));
	for (const matching of ids) {
		if (matching) clauses.push(inArray(userTable.id, matching) as ReturnType<typeof eq>);
	}
	return clauses.length ? and(...clauses) : undefined;
}

function appointmentSummary(row: {
	id: string;
	startAt: Date;
	status: string;
	providerUsername: string;
	providerPlaceName: string | null;
	serviceName: string;
	offeringSnapshot: unknown;
}): AdminAppointmentSummary {
	const snapshot = row.offeringSnapshot as { name?: string } | null;
	return {
		id: row.id,
		startAt: row.startAt,
		status: row.status,
		provider: row.providerPlaceName || row.providerUsername,
		service: row.serviceName,
		offering: snapshot?.name ?? null,
	};
}

async function aggregateUsers(users: UserRecord[]) {
	if (!users.length) return new Map<string, AdminUserRow>();
	const ids = users.map((user) => user.id);
	const [subscriptions, appointments] = await Promise.all([
		db
			.select({
				userId: serviceSubscriptionTable.userId,
				serviceId: serviceTable.id,
				serviceName: serviceTable.name,
				providerId: serviceProviderTable.id,
				providerUsername: serviceProviderTable.username,
				providerPlaceName: serviceProviderTable.placeName,
			})
			.from(serviceSubscriptionTable)
			.innerJoin(serviceProviderTable, eq(serviceProviderTable.id, serviceSubscriptionTable.serviceProviderId))
			.innerJoin(serviceTable, eq(serviceTable.id, serviceProviderTable.serviceId))
			.where(inArray(serviceSubscriptionTable.userId, ids)),
		db
			.select({
				userId: serviceProviderAppointmentTable.userId,
				id: serviceProviderAppointmentTable.id,
				startAt: serviceProviderAppointmentTable.startAt,
				status: serviceProviderAppointmentTable.status,
				providerUsername: serviceProviderTable.username,
				providerPlaceName: serviceProviderTable.placeName,
				serviceName: serviceTable.name,
				offeringSnapshot: serviceProviderAppointmentTable.offeringSnapshot,
			})
			.from(serviceProviderAppointmentTable)
			.innerJoin(serviceProviderTable, eq(serviceProviderTable.id, serviceProviderAppointmentTable.serviceProviderId))
			.innerJoin(serviceTable, eq(serviceTable.id, serviceProviderTable.serviceId))
			.where(inArray(serviceProviderAppointmentTable.userId, ids))
			.orderBy(asc(serviceProviderAppointmentTable.startAt)),
	]);

	const result = new Map<string, AdminUserRow>();
	for (const user of users) {
		const userSubscriptions = subscriptions.filter((row) => row.userId === user.id);
		const userAppointments = appointments
			.filter((row) => row.userId === user.id)
			.map(appointmentSummary);
		const now = Date.now();
		const next = userAppointments.find((appointment) => appointment.startAt.getTime() >= now && !["cancelled", "rejected", "withdrawn"].includes(appointment.status)) ?? null;
		const last = [...userAppointments].reverse().find((appointment) => appointment.startAt.getTime() < now) ?? null;
		result.set(user.id, {
			id: user.id,
			name: user.name,
			email: user.email,
			phone: user.phone,
			role: user.role,
			status: user.status,
			isAnonymous: user.isAnonymous ?? false,
			createdAt: user.createdAt,
			services: [...new Set(userSubscriptions.map((row) => row.serviceName))],
			providers: [...new Map(userSubscriptions.map((row) => [row.providerId, { id: row.providerId, label: row.providerPlaceName || row.providerUsername }])).values()],
			appointmentCount: userAppointments.length,
			nextAppointment: next,
			lastAppointment: last,
		});
	}
	return result;
}

export async function listAdminUsers(headers: Headers, query: AdminUsersQuery) {
	await requireAdmin(headers);
	const ids = await matchingIds(query);
	const where = baseWhere(query, ids);
	const [{ total }] = await db.select({ total: count() }).from(userTable).where(where);
	const users = await db
		.select()
		.from(userTable)
		.where(where)
		.orderBy(getOrderBy(query))
		.limit(query.pageSize)
		.offset(normalizePage(query.pageIndex, query.pageSize));
	const aggregates = await aggregateUsers(users);
	const [services, providers] = await Promise.all([
		db.select({ id: serviceTable.id, name: serviceTable.name }).from(serviceTable).orderBy(asc(serviceTable.name)),
		db.select({ id: serviceProviderTable.id, username: serviceProviderTable.username, placeName: serviceProviderTable.placeName }).from(serviceProviderTable).orderBy(asc(serviceProviderTable.username)),
	]);
	return {
		rows: users.map((user) => aggregates.get(user.id)).filter((row): row is AdminUserRow => Boolean(row)),
		rowCount: Number(total),
		pageCount: Math.ceil(Number(total) / query.pageSize),
		filterOptions: {
			services,
			providers: providers.map((provider) => ({ id: provider.id, username: provider.username, name: provider.placeName || provider.username })),
		},
	};
}

export async function updateUserRoles(headers: Headers, data: { userIds: string[]; role: AdminUserRole }) {
	await requireAdmin(headers);
	const { userIds, role } = data;
	const updated = await db
		.update(userTable)
		.set({ role })
		.where(inArray(userTable.id, userIds))
		.returning({ id: userTable.id });
	return { updated: updated.length };
}

export async function deleteUserAccount(headers: Headers, userId: string) {
	const admin = await requireAdmin(headers);
	if (admin.id === userId) {
		throw new Error("You cannot delete your own account.");
	}

	return db.transaction(async (tx) => {
		const providers = await tx.query.serviceProviderTable.findMany({
			where: eq(serviceProviderTable.userId, userId),
			columns: { id: true },
		});
		const providerIds = providers.map((provider) => provider.id);

		const linkedClientRows = await tx.query.serviceProviderClientTable.findMany({
			where: eq(serviceProviderClientTable.linkedUserId, userId),
			columns: { id: true },
		});
		const linkedClientIds = linkedClientRows.map((client) => client.id);

		if (providerIds.length > 0) {
			await tx.delete(serviceProviderClientMergeTable).where(
				or(
					inArray(serviceProviderClientMergeTable.serviceProviderId, providerIds),
					eq(serviceProviderClientMergeTable.actorUserId, userId),
				),
			);
			await tx.delete(providerPageContentRevisionTable).where(
				inArray(providerPageContentRevisionTable.serviceProviderId, providerIds),
			);
			await tx.delete(providerPageContentTable).where(
				inArray(providerPageContentTable.serviceProviderId, providerIds),
			);
			await tx.delete(serviceProviderDateWiseScheduleTable).where(
				inArray(serviceProviderDateWiseScheduleTable.serviceProviderId, providerIds),
			);
			await tx.delete(serviceProviderWeeklyHoursTable).where(
				inArray(serviceProviderWeeklyHoursTable.serviceProviderId, providerIds),
			);
			await tx.delete(serviceProviderTable).where(
				inArray(serviceProviderTable.id, providerIds),
			);
		}

		if (linkedClientIds.length > 0) {
			await tx.delete(serviceProviderClientMergeTable).where(
				or(
					inArray(serviceProviderClientMergeTable.sourceClientId, linkedClientIds),
					inArray(serviceProviderClientMergeTable.targetClientId, linkedClientIds),
				),
			);
		}

		await tx.delete(userTable).where(eq(userTable.id, userId));

		return { removed: true };
	});
}

export async function getAdminUserDetails(headers: Headers, userId: string): Promise<AdminUserDetails> {
	await requireAdmin(headers);
	const user = await db.query.userTable.findFirst({ where: eq(userTable.id, userId) });
	if (!user) throw new Error("User not found.");
	const [subscriptions, appointments] = await Promise.all([
		db
			.select({ id: serviceTable.id, name: serviceTable.name, provider: serviceProviderTable.placeName, providerUsername: serviceProviderTable.username })
			.from(serviceSubscriptionTable)
			.innerJoin(serviceProviderTable, eq(serviceProviderTable.id, serviceSubscriptionTable.serviceProviderId))
			.innerJoin(serviceTable, eq(serviceTable.id, serviceProviderTable.serviceId))
			.where(eq(serviceSubscriptionTable.userId, userId)),
		db
			.select({
				id: serviceProviderAppointmentTable.id,
				startAt: serviceProviderAppointmentTable.startAt,
				status: serviceProviderAppointmentTable.status,
				providerUsername: serviceProviderTable.username,
				providerPlaceName: serviceProviderTable.placeName,
				serviceName: serviceTable.name,
				offeringSnapshot: serviceProviderAppointmentTable.offeringSnapshot,
			})
			.from(serviceProviderAppointmentTable)
			.innerJoin(serviceProviderTable, eq(serviceProviderTable.id, serviceProviderAppointmentTable.serviceProviderId))
			.innerJoin(serviceTable, eq(serviceTable.id, serviceProviderTable.serviceId))
			.where(eq(serviceProviderAppointmentTable.userId, userId))
			.orderBy(desc(serviceProviderAppointmentTable.startAt))
			.limit(50),
	]);
	return {
		user: {
			id: user.id,
			name: user.name,
			email: user.email,
			phone: user.phone,
			role: user.role,
			status: user.status,
			isAnonymous: user.isAnonymous ?? false,
			createdAt: user.createdAt,
		},
		services: subscriptions.map((row) => ({ id: row.id, name: row.name, provider: row.provider || row.providerUsername })),
		appointments: appointments.map((row) => appointmentSummary(row)),
	};
}
