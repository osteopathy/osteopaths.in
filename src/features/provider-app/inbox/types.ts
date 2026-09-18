export type FellowServiceProvider = {
	id: string;
	displayName: string;
	username?: string | null;
	profilePhotoUrl?: string | null;
	specialization?: string | null;
	location?: string | null;
	lastMessagePreview?: string | null;
	lastMessageAt?: string | null;
	unreadCount?: number;
};

export type InboxMessage = {
	id: string;
	clientMessageId: string | null;
	senderId: string;
	body: string;
	createdAt: string;
};

export type Conversation = {
	id: string;
	connectionId: string;
	participant: FellowServiceProvider;
	messages: InboxMessage[];
};

export type ConversationSummary = Omit<Conversation, "messages">;

export type ProviderProfileContext = {
	provider: FellowServiceProvider & {
		description?: string | null;
		yearsOfExperience?: number;
		rating?: number | null;
	};
	offerings: Array<{
		id: string;
		name: string;
		description: string | null;
		durationMinutes: number;
		price: number;
		currency: string;
	}>;
	credentials: Array<{
		id: string;
		title: string;
		description: string | null;
		issuerName: string;
		evidenceUrl: string;
	}>;
};

export type InboxData = {
	fellows: FellowServiceProvider[];
	conversations: ConversationSummary[];
};

export type SendMessageInput = {
	conversationId: string;
	body: string;
	clientMessageId?: string;
};

export type InboxClient = {
	listInbox(service: string): Promise<InboxData>;
	listConversationHistory(service: string, conversationId: string): Promise<InboxMessage[]>;
	getProviderProfileContext(service: string, providerId: string): Promise<ProviderProfileContext>;
	openConversation(service: string, providerId: string): Promise<Conversation>;
	markConversationRead(service: string, conversationId: string): Promise<void>;
	sendMessage(service: string, input: SendMessageInput): Promise<InboxMessage>;
};
