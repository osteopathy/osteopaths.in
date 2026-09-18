import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "#/db";
import {
	serviceAuditLogTable,
	serviceCommunityMembershipTable,
	serviceCommunityMessageTable,
	serviceProviderTable,
	serviceTable,
	userTable,
} from "#/db/schema";
import type { ServiceAuditAction, ServiceCommunityMembershipStatus } from "#/db/schema";
import { requireAdmin } from "../access.server";

type DatabaseExecutor = Pick<typeof db, "query" | "insert" | "update" | "select">;

export type AdminCommunityMember = {
	membershipId: string;
	userId: string;
	status: ServiceCommunityMembershipStatus;
	providerId: string | null;
	providerUsername: string | null;
	userName: string | null;
	userEmail: string | null;
	updatedAt: Date;
};

export type AdminCommunityMessage = {
	id: string;
	senderId: string;
	senderName: string | null;
	body: string;
	removedAt: Date | null;
	removedBy: string | null;
	createdAt: Date;
};

/**
 * Tells the live PartyKit room a message was removed, mirroring the
 * server-to-party direction of the `x-partykit-secret`-gated calls
 * `party/service-community.ts` already makes the other way (party -> app,
 * via `src/routes/api/service-community/*`). The room's Durable Object is
 * always re-fetching fresh history from `/api/service-community/history` on
 * every new connect (see `party/service-community.ts` `onConnect`), so this
 * broadcast only needs to reach *already-connected* sockets — new
 * connections pick up the removal from the DB automatically.
 *
 * Best-effort: PartyKit being unreachable/misconfigured must never fail the
 * admin's moderation action, which has already durably landed in the DB by
 * the time this runs.
 */
async function notifyPartyKitOfRemoval(serviceSlug: string, messageId: string) {
	const secret = process.env.PARTYKIT_INTERNAL_SECRET;
	const host = process.env.VITE_PARTYKIT_HOST;
	if (!secret || !host) return;
	try {
		const protocol = /^(localhost|127\.0\.0\.1)/.test(host) ? "http" : "https";
		await fetch(`${protocol}://${host}/parties/service-community/${encodeURIComponent(serviceSlug)}`, {
			method: "POST",
			headers: { "content-type": "application/json", "x-partykit-secret": secret },
			body: JSON.stringify({ type: "removed", messageId }),
		});
	} catch {
		// Best-effort only — the DB soft-delete already succeeded and is the
		// source of truth; any live client will self-correct on its next
		// reconnect via the always-fresh history fetch.
	}
}

async function writeAuditLog(
	tx: DatabaseExecutor,
	entry: {
		actorUserId: string;
		serviceId: string;
		action: ServiceAuditAction;
		reason?: string | null;
		beforeStatus?: string | null;
		afterStatus?: string | null;
		targetUserId?: string | null;
		targetMessageId?: string | null;
	},
) {
	await tx.insert(serviceAuditLogTable).values({
		actorUserId: entry.actorUserId,
		serviceId: entry.serviceId,
		action: entry.action,
		reason: entry.reason?.trim() || null,
		beforeStatus: entry.beforeStatus ?? null,
		afterStatus: entry.afterStatus ?? null,
		targetUserId: entry.targetUserId ?? null,
		targetMessageId: entry.targetMessageId ?? null,
	});
}

/**
 * Every current community member of a Service — one row per
 * `service_community_membership` row, joined against the matching
 * `service_provider`/`user` rows for display identity. Includes every
 * status (active/left/muted/removed) so an admin can see and reinstate a
 * muted/removed provider, not just the currently-active roster.
 */
export async function listCommunityMembers(headers: Headers, serviceId: string): Promise<AdminCommunityMember[]> {
	await requireAdmin(headers);
	const rows = await db
		.select({
			membershipId: serviceCommunityMembershipTable.id,
			userId: serviceCommunityMembershipTable.userId,
			status: serviceCommunityMembershipTable.status,
			updatedAt: serviceCommunityMembershipTable.updatedAt,
			providerId: serviceProviderTable.id,
			providerUsername: serviceProviderTable.username,
			userName: userTable.name,
			userEmail: userTable.email,
		})
		.from(serviceCommunityMembershipTable)
		.leftJoin(userTable, eq(userTable.id, serviceCommunityMembershipTable.userId))
		.leftJoin(
			serviceProviderTable,
			and(eq(serviceProviderTable.userId, serviceCommunityMembershipTable.userId), eq(serviceProviderTable.serviceId, serviceId)),
		)
		.where(eq(serviceCommunityMembershipTable.serviceId, serviceId))
		.orderBy(desc(serviceCommunityMembershipTable.updatedAt));
	return rows;
}

/** Recent (non-removed) messages in a Service's community room, newest
 * first, for the admin moderation view. */
export async function listCommunityMessagesForAdmin(headers: Headers, serviceId: string): Promise<AdminCommunityMessage[]> {
	await requireAdmin(headers);
	const rows = await db
		.select({
			id: serviceCommunityMessageTable.id,
			senderId: serviceCommunityMessageTable.senderId,
			senderName: userTable.name,
			body: serviceCommunityMessageTable.body,
			removedAt: serviceCommunityMessageTable.removedAt,
			removedBy: serviceCommunityMessageTable.removedBy,
			createdAt: serviceCommunityMessageTable.createdAt,
		})
		.from(serviceCommunityMessageTable)
		.leftJoin(userTable, eq(userTable.id, serviceCommunityMessageTable.senderId))
		.where(and(eq(serviceCommunityMessageTable.serviceId, serviceId), isNull(serviceCommunityMessageTable.removedAt)))
		.orderBy(desc(serviceCommunityMessageTable.createdAt))
		.limit(100);
	return rows;
}

export async function removeCommunityMessage(headers: Headers, data: { messageId: string; reason?: string }) {
	const admin = await requireAdmin(headers);

	const { updated, serviceId } = await db.transaction(async (tx) => {
		const message = await tx.query.serviceCommunityMessageTable.findFirst({ where: eq(serviceCommunityMessageTable.id, data.messageId) });
		if (!message) throw new Error("Message not found.");
		if (message.removedAt) throw new Error("This message has already been removed.");

		const [updated] = await tx
			.update(serviceCommunityMessageTable)
			.set({ removedAt: new Date(), removedBy: admin.id })
			.where(eq(serviceCommunityMessageTable.id, data.messageId))
			.returning();

		await writeAuditLog(tx, {
			actorUserId: admin.id,
			serviceId: message.serviceId,
			action: "community_message_removed",
			reason: data.reason,
			targetUserId: message.senderId,
			targetMessageId: message.id,
		});

		return { updated, serviceId: message.serviceId };
	});

	const service = await db.query.serviceTable.findFirst({ where: eq(serviceTable.id, serviceId), columns: { slug: true } });
	if (service) await notifyPartyKitOfRemoval(service.slug, data.messageId);

	return updated;
}

async function transitionMembership(
	headers: Headers,
	data: { membershipId: string; reason?: string },
	options: {
		allowedFrom: ServiceCommunityMembershipStatus[];
		nextStatus: ServiceCommunityMembershipStatus;
		auditAction: ServiceAuditAction;
		invalidMessage: string;
	},
) {
	const admin = await requireAdmin(headers);

	return db.transaction(async (tx) => {
		const membership = await tx.query.serviceCommunityMembershipTable.findFirst({ where: eq(serviceCommunityMembershipTable.id, data.membershipId) });
		if (!membership) throw new Error("Community membership not found.");
		if (!options.allowedFrom.includes(membership.status as ServiceCommunityMembershipStatus)) {
			throw new Error(options.invalidMessage);
		}

		const [updated] = await tx
			.update(serviceCommunityMembershipTable)
			.set({ status: options.nextStatus })
			.where(eq(serviceCommunityMembershipTable.id, data.membershipId))
			.returning();

		await writeAuditLog(tx, {
			actorUserId: admin.id,
			serviceId: membership.serviceId,
			action: options.auditAction,
			reason: data.reason,
			beforeStatus: membership.status,
			afterStatus: options.nextStatus,
			targetUserId: membership.userId,
		});

		return updated;
	});
}

/** Mutes a currently-active member — they stay a visible member who can
 * read the room but can't post, until an admin reinstates them. */
export async function muteCommunityMember(headers: Headers, data: { membershipId: string; reason?: string }) {
	return transitionMembership(headers, data, {
		allowedFrom: ["active"],
		nextStatus: "muted",
		auditAction: "community_member_muted",
		invalidMessage: "Only an active community member can be muted.",
	});
}

/** Full admin-initiated removal — the same end state as a voluntary leave,
 * distinguished in the audit trail by an admin being the actor. */
export async function removeCommunityMember(headers: Headers, data: { membershipId: string; reason?: string }) {
	return transitionMembership(headers, data, {
		allowedFrom: ["active", "muted"],
		nextStatus: "removed",
		auditAction: "community_member_removed",
		invalidMessage: "This provider is not currently a member of the community room.",
	});
}

/** Reinstates a muted/removed member back to active — the same transition a
 * voluntary rejoin uses, just admin-initiated. */
export async function reinstateCommunityMember(headers: Headers, data: { membershipId: string; reason?: string }) {
	return transitionMembership(headers, data, {
		allowedFrom: ["muted", "removed"],
		nextStatus: "active",
		auditAction: "community_member_reinstated",
		invalidMessage: "Only a muted or removed provider can be reinstated.",
	});
}

