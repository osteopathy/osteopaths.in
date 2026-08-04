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
	listFellows: () => Promise<{ providers: InboxProvider[] }>;
	listConversations: () => Promise<{ conversations: InboxConversation[] }>;
	listMessages: (input: { data: { conversationId: string } }) => Promise<{ messages: ServerInboxMessage[] }>;
	ensureConversation: (input: { data: { providerId: string } }) => Promise<InboxConversationLike>;
	getProviderProfileContext: (input: { data: { providerId: string } }) => Promise<ServerProviderProfileContext>;
	markConversationRead: (input: { data: { conversationId: string } }) => Promise<{ ok: true }>;
	sendMessage: (input: { data: SendMessageInput }) => Promise<ServerInboxMessage>;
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
	async listInbox(): Promise<InboxData> {
		const [{ providers }, { conversations }] = await Promise.all([
			serverFunctions.listFellows(),
			serverFunctions.listConversations(),
		]);
		const loadedConversations = await Promise.all(conversations.map(async (conversation) => {
			const { messages } = await serverFunctions.listMessages({ data: { conversationId: conversation.id } });
			return toConversation(conversation, messages);
		}));
		return {
			fellows: providers.map((provider) => toFellow(provider, conversations.find((conversation) => conversation.participant.id === provider.id))),
			conversations: loadedConversations,
		};
	},
	async getProviderProfileContext(providerId: string): Promise<ProviderProfileContext> {
		return toProfileContext(await serverFunctions.getProviderProfileContext({ data: { providerId } }));
	},
	async openConversation(providerId: string): Promise<Conversation> {
		const conversation = await serverFunctions.ensureConversation({ data: { providerId } });
		const [{ messages }] = await Promise.all([
			serverFunctions.listMessages({ data: { conversationId: conversation.id } }),
			serverFunctions.markConversationRead({ data: { conversationId: conversation.id } }),
		]);
		return toConversation(conversation, messages);
	},
	async markConversationRead(conversationId: string): Promise<void> {
		await serverFunctions.markConversationRead({ data: { conversationId } });
	},
	async sendMessage(input: SendMessageInput): Promise<InboxMessage> {
		return toMessage(await serverFunctions.sendMessage({ data: input }));
	},
};
