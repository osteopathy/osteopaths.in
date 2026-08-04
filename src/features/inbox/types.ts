export type InboxProvider = {
	id: string;
	userId: string;
	username: string;
	profilePhotoUrl: string | null;
	description: string | null;
	placeName: string | null;
	city: string;
	state: string;
	country: string;
	primarySpecialization: string | null;
	yearsOfExperience: number;
	rating: number | null;
};

export type ProviderProfileContext = {
	provider: InboxProvider;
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

export type InboxConversation = {
	id: string;
	connectionId: string;
	participant: InboxProvider;
	unreadCount: number;
	lastMessage: {
		id: string;
		senderId: string;
		body: string;
		createdAt: Date;
	} | null;
};

export type InboxMessage = {
	id: string;
	conversationId: string;
	senderId: string;
	body: string;
	clientMessageId: string | null;
	createdAt: Date;
};
