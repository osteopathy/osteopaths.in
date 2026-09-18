import {
	ensureConversationFn,
	getProviderProfileContextFn,
	listConversationsFn,
	listFellowServiceProvidersFn,
	listMessagesFn,
	markConversationReadFn,
	sendMessageFn,
} from "#/features/inbox/functions";
import type { InboxConversation, InboxMessage as ServerInboxMessage, InboxProvider } from "#/features/inbox/types";
import type { Conversation, FellowServiceProvider, InboxClient, InboxData, InboxMessage, ProviderProfileContext, SendMessageInput } from "./types";

type InboxFunctions = {
	listFellows: (input: { data: { service: string } }) => Promise<{ providers: InboxProvider[] }>;
	listConversations: (input: { data: { service: string } }) => Promise<{ conversations: InboxConversation[] }>;
	listMessages: (input: { data: { service: string; conversationId: string } }) => Promise<{ messages: ServerInboxMessage[] }>;
	ensureConversation: (input: { data: { service: string; providerId: string } }) => Promise<InboxConversationLike>;
	getProviderProfileContext: (input: { data: { service: string; providerId: string } }) => Promise<ServerProviderProfileContext>;
	markConversationRead: (input: { data: { service: string; conversationId: string } }) => Promise<{ ok: true }>;
	sendMessage: (input: { data: { service: string } & SendMessageInput }) => Promise<ServerInboxMessage>;
};

type InboxConversationLike = Pick<InboxConversation, "id" | "connectionId" | "participant"> & Partial<Pick<InboxConversation, "unreadCount" | "lastMessage">>;

type ServerProviderProfileContext = {
	provider: InboxProvider;
	offerings: ProviderProfileContext["offerings"];
	credentials: ProviderProfileContext["credentials"];
};

const serverFunctions = {
	listFellows: listFellowServiceProvidersFn,
	listConversations: listConversationsFn,
	listMessages: listMessagesFn,
	ensureConversation: ensureConversationFn,
	getProviderProfileContext: getProviderProfileContextFn,
	markConversationRead: markConversationReadFn,
	sendMessage: sendMessageFn,
} as unknown as InboxFunctions;

function toDateString(value: Date | string): string {
	return value instanceof Date ? value.toISOString() : value;
}

function toFellow(provider: InboxProvider, conversation?: InboxConversationLike): FellowServiceProvider {
	return {
		id: provider.id,
		displayName: provider.placeName || provider.username,
		username: provider.username,
		profilePhotoUrl: provider.profilePhotoUrl,
		specialization: provider.primarySpecialization,
		location: [provider.city, provider.state].filter(Boolean).join(", ") || null,
		lastMessagePreview: conversation?.lastMessage?.body ?? null,
		lastMessageAt: conversation?.lastMessage ? toDateString(conversation.lastMessage.createdAt) : null,
		unreadCount: conversation?.unreadCount ?? 0,
	};
}

function toMessage(message: ServerInboxMessage): InboxMessage {
	return {
		id: message.id,
		clientMessageId: message.clientMessageId,
		senderId: message.senderId,
		body: message.body,
		createdAt: toDateString(message.createdAt),
	};
}

function toConversation(conversation: InboxConversationLike, messages: ServerInboxMessage[] = []): Conversation {
	return {
		id: conversation.id,
		connectionId: conversation.connectionId,
		participant: toFellow(conversation.participant, conversation),
		messages: messages.map(toMessage),
	};
}

function toProfileContext(context: ServerProviderProfileContext): ProviderProfileContext {
	return {
		provider: toFellow(context.provider),
		offerings: context.offerings,
		credentials: context.credentials,
	};
}

export const inboxClient: InboxClient = {
	async listInbox(service: string): Promise<InboxData> {
		const [{ providers }, { conversations }] = await Promise.all([
			serverFunctions.listFellows({ data: { service } }),
			serverFunctions.listConversations({ data: { service } }),
		]);
		return {
			fellows: providers.map((provider) => toFellow(provider, conversations.find((conversation) => conversation.participant.id === provider.id))),
			conversations: conversations.map((conversation) => toConversation(conversation)),
		};
	},
	async listConversationHistory(service: string, conversationId: string): Promise<InboxMessage[]> {
		const { messages } = await serverFunctions.listMessages({ data: { service, conversationId } });
		return messages.map(toMessage);
	},
	async getProviderProfileContext(service: string, providerId: string): Promise<ProviderProfileContext> {
		return toProfileContext(await serverFunctions.getProviderProfileContext({ data: { service, providerId } }));
	},
	async openConversation(service: string, providerId: string): Promise<Conversation> {
		const conversation = await serverFunctions.ensureConversation({ data: { service, providerId } });
		await serverFunctions.markConversationRead({ data: { service, conversationId: conversation.id } });
		return toConversation(conversation);
	},
	async markConversationRead(service: string, conversationId: string): Promise<void> {
		await serverFunctions.markConversationRead({ data: { service, conversationId } });
	},
	async sendMessage(service: string, input: SendMessageInput): Promise<InboxMessage> {
		return toMessage(await serverFunctions.sendMessage({ data: { service, ...input } }));
	},
};
