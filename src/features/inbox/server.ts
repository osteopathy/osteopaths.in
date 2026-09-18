import { and, asc, desc, eq, inArray, ne, or, sql } from "drizzle-orm";
import { db } from "#/db";
import {
	connectionTable,
	conversationMessageTable,
	conversationTable,
	conversationUnreadTable,
	serviceProviderCredentialTable,
	serviceProviderOfferingTable,
	serviceProviderTable,
	serviceTable,
} from "#/db/schema";
import { requireOsteopathyProvider } from "#/features/provider-app/provider-access.server";
import type { InboxConversation, InboxMessage, InboxProvider, ProviderProfileContext } from "./types";

/**
 * A lighter session check for the connection-scoped inbox endpoints invoked
 * by the PartyKit relay (see src/routes/api/inbox/*). Those calls happen
 * outside any `/$service/*` route, so there is no Service slug to resolve —
 * and none is needed: the real authorization for an established connection
 * is `getConnectionForUser`/`getConnectionByIdForUser` checking the caller
 * is one of the two participants, not which Service they provide.
 */
async function requireInboxSessionUser(headers: Headers): Promise<{ userId: string }> {
	const { auth } = await import("#/lib/auth");
	const session = await auth.api.getSession({ headers });
	if (!session?.user?.id) {
		throw new Error("Please sign in to continue.");
	}
	return { userId: session.user.id };
}

const providerSelection = {
	id: serviceProviderTable.id,
	userId: serviceProviderTable.userId,
	username: serviceProviderTable.username,
	profilePhotoUrl: serviceProviderTable.profilePhotoUrl,
	description: serviceProviderTable.description,
	placeName: serviceProviderTable.placeName,
	city: serviceProviderTable.city,
	state: serviceProviderTable.state,
	country: serviceProviderTable.country,
	primarySpecialization: serviceProviderTable.primarySpecialization,
	yearsOfExperience: serviceProviderTable.yearsOfExperience,
	rating: serviceProviderTable.rating,
};

async function getServiceBySlug(serviceSlug: string) {
	const service = await db.query.serviceTable.findFirst({ where: eq(serviceTable.slug, serviceSlug) });
	if (!service) throw new Error("This service is not configured.");
	return service;
}

async function getEligibleProvider(providerId: string, serviceId: string): Promise<InboxProvider> {
	const [provider] = await db
		.select(providerSelection)
		.from(serviceProviderTable)
		.where(and(
			eq(serviceProviderTable.id, providerId),
			eq(serviceProviderTable.serviceId, serviceId),
			eq(serviceProviderTable.status, "active"),
			eq(serviceProviderTable.visibilityType, "public"),
		))
		.limit(1);
	if (!provider) throw new Error("Provider not found.");
	return provider;
}

export async function listFellowServiceProviders(headers: Headers, serviceSlug: string): Promise<{ providers: InboxProvider[] }> {
	const { userId } = await requireOsteopathyProvider(headers, serviceSlug);
	const service = await getServiceBySlug(serviceSlug);
	const providers = await db
		.select(providerSelection)
		.from(serviceProviderTable)
		.where(and(
			eq(serviceProviderTable.serviceId, service.id),
			eq(serviceProviderTable.status, "active"),
			eq(serviceProviderTable.visibilityType, "public"),
			ne(serviceProviderTable.userId, userId),
		))
		.orderBy(asc(serviceProviderTable.username));
	return { providers };
}

export async function getProviderProfileContext(headers: Headers, serviceSlug: string, providerId: string): Promise<ProviderProfileContext> {
	await requireOsteopathyProvider(headers, serviceSlug);
	const service = await getServiceBySlug(serviceSlug);
	const provider = await getEligibleProvider(providerId, service.id);
	const [offerings, credentials] = await Promise.all([
		db.select({
			id: serviceProviderOfferingTable.id,
			name: serviceProviderOfferingTable.name,
			description: serviceProviderOfferingTable.description,
			durationMinutes: serviceProviderOfferingTable.durationMinutes,
			price: serviceProviderOfferingTable.price,
			currency: serviceProviderOfferingTable.currency,
		}).from(serviceProviderOfferingTable)
			.where(eq(serviceProviderOfferingTable.serviceProviderId, provider.id))
			.orderBy(asc(serviceProviderOfferingTable.sortOrder)),
		db.select({
			id: serviceProviderCredentialTable.id,
			title: serviceProviderCredentialTable.title,
			description: serviceProviderCredentialTable.description,
			issuerName: serviceProviderCredentialTable.issuerName,
			evidenceUrl: serviceProviderCredentialTable.evidenceUrl,
		}).from(serviceProviderCredentialTable)
			.where(and(
				eq(serviceProviderCredentialTable.serviceProviderId, provider.id),
				eq(serviceProviderCredentialTable.isPublic, true),
			))
			.orderBy(asc(serviceProviderCredentialTable.sortOrder)),
	]);
	return { provider, offerings, credentials };
}

function canonicalPair(userId: string, otherUserId: string): [string, string] {
	return userId < otherUserId ? [userId, otherUserId] : [otherUserId, userId];
}

async function getConnectionForUser(userId: string, conversationId: string) {
	const [row] = await db
		.select({
			conversation: conversationTable,
			connection: connectionTable,
		})
		.from(conversationTable)
		.innerJoin(connectionTable, eq(connectionTable.id, conversationTable.connectionId))
		.where(and(
			eq(conversationTable.id, conversationId),
			or(eq(connectionTable.userAId, userId), eq(connectionTable.userBId, userId)),
		))
		.limit(1);
	if (!row) throw new Error("Conversation not found.");
	return row;
}

async function getConnectionByIdForUser(userId: string, connectionId: string) {
	const [row] = await db
		.select({
			conversation: conversationTable,
			connection: connectionTable,
		})
		.from(connectionTable)
		.innerJoin(conversationTable, eq(conversationTable.connectionId, connectionTable.id))
		.where(and(
			eq(connectionTable.id, connectionId),
			or(eq(connectionTable.userAId, userId), eq(connectionTable.userBId, userId)),
		))
		.limit(1);
	if (!row) throw new Error("Connection not found.");
	return row;
}

export async function ensureConversation(headers: Headers, serviceSlug: string, providerId: string) {
	const { userId } = await requireOsteopathyProvider(headers, serviceSlug);
	const service = await getServiceBySlug(serviceSlug);
	const provider = await getEligibleProvider(providerId, service.id);
	if (provider.userId === userId) throw new Error("You cannot start a Conversation with yourself.");
	const [userAId, userBId] = canonicalPair(userId, provider.userId);

	return db.transaction(async (tx) => {
		await tx.insert(connectionTable).values({ userAId, userBId }).onConflictDoNothing({
			target: [connectionTable.userAId, connectionTable.userBId],
		});
		const [connection] = await tx.select().from(connectionTable)
			.where(and(eq(connectionTable.userAId, userAId), eq(connectionTable.userBId, userBId))).limit(1);
		if (!connection) throw new Error("Unable to create Connection.");
		await tx.insert(conversationTable).values({ connectionId: connection.id }).onConflictDoNothing({
			target: conversationTable.connectionId,
		});
		const [conversation] = await tx.select().from(conversationTable)
			.where(eq(conversationTable.connectionId, connection.id)).limit(1);
		if (!conversation) throw new Error("Unable to create Conversation.");
		for (const participantId of [userAId, userBId]) {
			await tx.insert(conversationUnreadTable).values({
				conversationId: conversation.id,
				userId: participantId,
			}).onConflictDoNothing({
				target: [conversationUnreadTable.conversationId, conversationUnreadTable.userId],
			});
		}
		return { id: conversation.id, connectionId: connection.id, participant: provider };
	});
}

export async function listConversations(headers: Headers, serviceSlug: string): Promise<{ conversations: InboxConversation[] }> {
	const { userId } = await requireOsteopathyProvider(headers, serviceSlug);
	const service = await getServiceBySlug(serviceSlug);
	const rows = await db.select({
		conversation: conversationTable,
		connection: connectionTable,
		unreadCount: conversationUnreadTable.unreadCount,
	}).from(conversationTable)
		.innerJoin(connectionTable, eq(connectionTable.id, conversationTable.connectionId))
		.leftJoin(conversationUnreadTable, and(
			eq(conversationUnreadTable.conversationId, conversationTable.id),
			eq(conversationUnreadTable.userId, userId),
		))
		.where(or(eq(connectionTable.userAId, userId), eq(connectionTable.userBId, userId)))
		.orderBy(desc(conversationTable.updatedAt));
	const otherIds = rows.map(({ connection }) => connection.userAId === userId ? connection.userBId : connection.userAId);
	const providers = otherIds.length === 0 ? [] : await db.select(providerSelection).from(serviceProviderTable).where(and(
		inArray(serviceProviderTable.userId, otherIds),
		eq(serviceProviderTable.serviceId, service.id),
		eq(serviceProviderTable.status, "active"),
		eq(serviceProviderTable.visibilityType, "public"),
	));
	const providerByUser = new Map(providers.map((provider) => [provider.userId, provider]));
	const lastMessages = rows.length === 0 ? [] : await db.select().from(conversationMessageTable)
		.where(inArray(conversationMessageTable.conversationId, rows.map(({ conversation }) => conversation.id)))
		.orderBy(desc(conversationMessageTable.createdAt));
	const lastByConversation = new Map<string, InboxMessage>();
	for (const message of lastMessages) if (!lastByConversation.has(message.conversationId)) lastByConversation.set(message.conversationId, message);
	return {
		conversations: rows.flatMap(({ conversation, connection, unreadCount }) => {
			const participant = providerByUser.get(connection.userAId === userId ? connection.userBId : connection.userAId);
			if (!participant) return [];
			return [{ id: conversation.id, connectionId: connection.id, participant, unreadCount: unreadCount ?? 0, lastMessage: lastByConversation.get(conversation.id) ?? null }];
		}),
	};
}

export async function listMessages(headers: Headers, serviceSlug: string, conversationId: string): Promise<{ messages: InboxMessage[] }> {
	const { userId } = await requireOsteopathyProvider(headers, serviceSlug);
	await getConnectionForUser(userId, conversationId);
	const messages = await db.select().from(conversationMessageTable)
		.where(eq(conversationMessageTable.conversationId, conversationId))
		.orderBy(asc(conversationMessageTable.createdAt));
	return { messages };
}

async function sendMessageAsUser(userId: string, input: { conversationId: string; body: string; clientMessageId?: string }) {
	const body = input.body.trim();
	if (!body) throw new Error("Message cannot be empty.");
	if (body.length > 4000) throw new Error("Message is too long.");
	const clientMessageId = input.clientMessageId?.trim() || null;

	return db.transaction(async (tx) => {
		const { connection } = await getConnectionForUser(userId, input.conversationId);
		const recipientId = connection.userAId === userId ? connection.userBId : connection.userAId;
		let message: InboxMessage | undefined;
		let wasInserted = true;

		if (clientMessageId) {
			const inserted = await tx.insert(conversationMessageTable).values({
				conversationId: input.conversationId,
				senderId: userId,
				body,
				clientMessageId,
			}).onConflictDoNothing({
				target: [
					conversationMessageTable.conversationId,
					conversationMessageTable.senderId,
					conversationMessageTable.clientMessageId,
				],
			}).returning();
			message = inserted[0];
			wasInserted = Boolean(message);
			if (!message) {
				const [existing] = await tx.select().from(conversationMessageTable).where(and(
					eq(conversationMessageTable.conversationId, input.conversationId),
					eq(conversationMessageTable.senderId, userId),
					eq(conversationMessageTable.clientMessageId, clientMessageId),
				)).limit(1);
				message = existing;
			}
		} else {
			const inserted = await tx.insert(conversationMessageTable).values({
				conversationId: input.conversationId,
				senderId: userId,
				body,
				clientMessageId,
			}).returning();
			message = inserted[0];
		}
		if (!message) throw new Error("Unable to send message.");

		if (wasInserted) {
			await tx.update(conversationTable).set({ updatedAt: new Date() })
				.where(eq(conversationTable.id, input.conversationId));
			await tx.insert(conversationUnreadTable).values({
				conversationId: input.conversationId,
				userId: recipientId,
			}).onConflictDoNothing({
				target: [conversationUnreadTable.conversationId, conversationUnreadTable.userId],
			});
			await tx.update(conversationUnreadTable)
				.set({ unreadCount: sql`${conversationUnreadTable.unreadCount} + 1` })
				.where(and(eq(conversationUnreadTable.conversationId, input.conversationId), eq(conversationUnreadTable.userId, recipientId)));
		}
		return message;
	});
}

export async function sendMessage(headers: Headers, serviceSlug: string, input: { conversationId: string; body: string; clientMessageId?: string }) {
	const { userId } = await requireOsteopathyProvider(headers, serviceSlug);
	return sendMessageAsUser(userId, input);
}

export async function markConversationRead(headers: Headers, serviceSlug: string, conversationId: string) {
	const { userId } = await requireOsteopathyProvider(headers, serviceSlug);
	await getConnectionForUser(userId, conversationId);
	await db.update(conversationUnreadTable).set({ unreadCount: 0, lastReadAt: new Date() })
		.where(and(eq(conversationUnreadTable.conversationId, conversationId), eq(conversationUnreadTable.userId, userId)));
	return { ok: true as const };
}

export async function authorizeInboxConnection(headers: Headers, serviceSlug: string, conversationId: string) {
	const { userId } = await requireOsteopathyProvider(headers, serviceSlug);
	await getConnectionForUser(userId, conversationId);
	return { userId, conversationId };
}

export async function authorizeInboxConnectionByConnection(headers: Headers, connectionId: string) {
	const { userId } = await requireInboxSessionUser(headers);
	const { conversation } = await getConnectionByIdForUser(userId, connectionId);
	return { userId, conversationId: conversation.id, connectionId };
}

export async function listMessagesByConnection(headers: Headers, connectionId: string) {
	const { userId } = await requireInboxSessionUser(headers);
	const { conversation } = await getConnectionByIdForUser(userId, connectionId);
	const messages = await db.select().from(conversationMessageTable)
		.where(eq(conversationMessageTable.conversationId, conversation.id))
		.orderBy(desc(conversationMessageTable.createdAt))
		.limit(50);
	return { messages: messages.reverse() };
}

export async function sendMessageByConnection(headers: Headers, connectionId: string, input: { body: string; clientMessageId?: string }) {
	const { userId } = await requireInboxSessionUser(headers);
	const { conversation } = await getConnectionByIdForUser(userId, connectionId);
	return sendMessageAsUser(userId, { conversationId: conversation.id, ...input });
}
