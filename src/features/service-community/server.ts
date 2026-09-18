import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "#/db";
import { serviceCommunityMembershipTable, serviceCommunityMessageTable, serviceTable, userTable } from "#/db/schema";
import type { ServiceCommunityMembershipStatus } from "#/db/schema";
import { requireOsteopathyProvider } from "#/features/provider-app/provider-access.server";
import type { CommunityMembershipView, CommunityMessage } from "./types";

const BODY_LIMIT = 4000;
const HISTORY_LIMIT = 50;

/**
 * A lighter session check for the Service-scoped community endpoints invoked
 * by the PartyKit relay (see src/routes/api/service-community/*), mirroring
 * `requireInboxSessionUser` in src/features/inbox/server.ts. Those calls
 * happen outside any `/$service/*` route, so authorization there is
 * membership-status-based, not `requireOsteopathyProvider`-based.
 */
async function requireCommunitySessionUser(headers: Headers): Promise<{ userId: string }> {
	const { auth } = await import("#/lib/auth");
	const session = await auth.api.getSession({ headers });
	if (!session?.user?.id) {
		throw new Error("Please sign in to continue.");
	}
	return { userId: session.user.id };
}

async function getServiceBySlug(serviceSlug: string) {
	const service = await db.query.serviceTable.findFirst({ where: eq(serviceTable.slug, serviceSlug) });
	if (!service) throw new Error("This service is not configured.");
	return service;
}

async function getMembership(userId: string, serviceId: string) {
	return db.query.serviceCommunityMembershipTable.findFirst({
		where: and(eq(serviceCommunityMembershipTable.serviceId, serviceId), eq(serviceCommunityMembershipTable.userId, userId)),
	});
}

function membershipView(status: ServiceCommunityMembershipStatus | undefined): CommunityMembershipView {
	const resolved = status ?? "left";
	return { status: resolved, canPost: resolved === "active" };
}

/** Read access: any membership row that isn't `left`/`removed` (i.e.
 * `active` or `muted`) can view the room. Posting is `active`-only. */
function canRead(status: ServiceCommunityMembershipStatus | undefined) {
	return status === "active" || status === "muted";
}

async function requireReadableMembership(userId: string, serviceId: string) {
	const membership = await getMembership(userId, serviceId);
	if (!membership || !canRead(membership.status)) {
		throw new Error("You are not a member of this Service's community room.");
	}
	return membership;
}

function selectMessage() {
	return {
		id: serviceCommunityMessageTable.id,
		serviceId: serviceCommunityMessageTable.serviceId,
		senderId: serviceCommunityMessageTable.senderId,
		senderName: userTable.name,
		body: serviceCommunityMessageTable.body,
		clientMessageId: serviceCommunityMessageTable.clientMessageId,
		createdAt: serviceCommunityMessageTable.createdAt,
	};
}

async function fetchMessages(serviceId: string, limit?: number): Promise<CommunityMessage[]> {
	const query = db
		.select(selectMessage())
		.from(serviceCommunityMessageTable)
		.leftJoin(userTable, eq(userTable.id, serviceCommunityMessageTable.senderId))
		.where(and(eq(serviceCommunityMessageTable.serviceId, serviceId), isNull(serviceCommunityMessageTable.removedAt)))
		.orderBy(desc(serviceCommunityMessageTable.createdAt));
	const rows = limit ? await query.limit(limit) : await query;
	return rows.reverse();
}

async function insertMessage(serviceId: string, senderId: string, body: string, clientMessageId: string | null) {
	const trimmed = body.trim();
	if (!trimmed) throw new Error("Message cannot be empty.");
	if (trimmed.length > BODY_LIMIT) throw new Error("Message is too long.");

	if (clientMessageId) {
		const inserted = await db
			.insert(serviceCommunityMessageTable)
			.values({ serviceId, senderId, body: trimmed, clientMessageId })
			.onConflictDoNothing({
				target: [serviceCommunityMessageTable.serviceId, serviceCommunityMessageTable.senderId, serviceCommunityMessageTable.clientMessageId],
			})
			.returning({ id: serviceCommunityMessageTable.id });
		const id = inserted[0]?.id ?? (await db.query.serviceCommunityMessageTable.findFirst({
			where: and(
				eq(serviceCommunityMessageTable.serviceId, serviceId),
				eq(serviceCommunityMessageTable.senderId, senderId),
				eq(serviceCommunityMessageTable.clientMessageId, clientMessageId),
			),
		}))?.id;
		if (!id) throw new Error("Unable to send message.");
		const [message] = await db.select(selectMessage()).from(serviceCommunityMessageTable)
			.leftJoin(userTable, eq(userTable.id, serviceCommunityMessageTable.senderId))
			.where(eq(serviceCommunityMessageTable.id, id)).limit(1);
		if (!message) throw new Error("Unable to send message.");
		return message;
	}

	const [inserted] = await db.insert(serviceCommunityMessageTable).values({ serviceId, senderId, body: trimmed }).returning({ id: serviceCommunityMessageTable.id });
	if (!inserted) throw new Error("Unable to send message.");
	const [message] = await db.select(selectMessage()).from(serviceCommunityMessageTable)
		.leftJoin(userTable, eq(userTable.id, serviceCommunityMessageTable.senderId))
		.where(eq(serviceCommunityMessageTable.id, inserted.id)).limit(1);
	if (!message) throw new Error("Unable to send message.");
	return message;
}

// ---- Provider-app entry points (gated through requireOsteopathyProvider) ----

export async function getCommunityMembership(headers: Headers, serviceSlug: string): Promise<CommunityMembershipView> {
	const { userId } = await requireOsteopathyProvider(headers, serviceSlug);
	const service = await getServiceBySlug(serviceSlug);
	const membership = await getMembership(userId, service.id);
	return membershipView(membership?.status);
}

export async function listCommunityMessages(headers: Headers, serviceSlug: string): Promise<{ messages: CommunityMessage[] }> {
	const { userId } = await requireOsteopathyProvider(headers, serviceSlug);
	const service = await getServiceBySlug(serviceSlug);
	await requireReadableMembership(userId, service.id);
	return { messages: await fetchMessages(service.id) };
}

export async function sendCommunityMessage(
	headers: Headers,
	serviceSlug: string,
	input: { body: string; clientMessageId?: string },
): Promise<CommunityMessage> {
	const { userId } = await requireOsteopathyProvider(headers, serviceSlug);
	const service = await getServiceBySlug(serviceSlug);
	const membership = await getMembership(userId, service.id);
	if (!membership || membership.status !== "active") {
		throw new Error(
			membership?.status === "muted"
				? "You have been muted in this community room and can't post."
				: "You are not an active member of this Service's community room.",
		);
	}
	return insertMessage(service.id, userId, input.body, input.clientMessageId?.trim() || null);
}

/** Voluntary leave — only legal from `active`. Muted/removed members must be
 * reinstated by an admin; they can't self-serve back to a normal state via
 * leave/rejoin. */
export async function leaveCommunity(headers: Headers, serviceSlug: string): Promise<CommunityMembershipView> {
	const { userId } = await requireOsteopathyProvider(headers, serviceSlug);
	const service = await getServiceBySlug(serviceSlug);
	const membership = await getMembership(userId, service.id);
	if (!membership || membership.status !== "active") {
		throw new Error("You can only leave the community room while you're an active member.");
	}
	await db.update(serviceCommunityMembershipTable).set({ status: "left" })
		.where(eq(serviceCommunityMembershipTable.id, membership.id));
	return { status: "left", canPost: false };
}

/** Voluntary rejoin — only legal from `left`. */
export async function rejoinCommunity(headers: Headers, serviceSlug: string): Promise<CommunityMembershipView> {
	const { userId } = await requireOsteopathyProvider(headers, serviceSlug);
	const service = await getServiceBySlug(serviceSlug);
	const membership = await getMembership(userId, service.id);
	if (!membership || membership.status !== "left") {
		throw new Error(
			membership?.status === "muted" || membership?.status === "removed"
				? "Only an admin can reinstate you to this community room."
				: "You're already a member of this community room.",
		);
	}
	await db.update(serviceCommunityMembershipTable).set({ status: "active" })
		.where(eq(serviceCommunityMembershipTable.id, membership.id));
	return { status: "active", canPost: true };
}

// ---- PartyKit relay entry points (Service-slug-keyed room, session-only auth) ----

export async function authorizeCommunityRoom(headers: Headers, serviceSlug: string) {
	const { userId } = await requireCommunitySessionUser(headers);
	const service = await getServiceBySlug(serviceSlug);
	const membership = await requireReadableMembership(userId, service.id);
	return { userId, serviceId: service.id, serviceSlug, canPost: membership.status === "active" };
}

export async function listCommunityHistoryForRoom(headers: Headers, serviceSlug: string) {
	const { userId } = await requireCommunitySessionUser(headers);
	const service = await getServiceBySlug(serviceSlug);
	await requireReadableMembership(userId, service.id);
	return { messages: await fetchMessages(service.id, HISTORY_LIMIT) };
}

export async function sendCommunityMessageForRoom(headers: Headers, serviceSlug: string, input: { body: string; clientMessageId?: string }) {
	const { userId } = await requireCommunitySessionUser(headers);
	const service = await getServiceBySlug(serviceSlug);
	const membership = await getMembership(userId, service.id);
	if (!membership || membership.status !== "active") {
		throw new Error(
			membership?.status === "muted"
				? "You have been muted in this community room and can't post."
				: "You are not an active member of this Service's community room.",
		);
	}
	return insertMessage(service.id, userId, input.body, input.clientMessageId?.trim() || null);
}
