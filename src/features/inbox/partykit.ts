import { PartySocket } from "partysocket";

export type InboxRoomMessage = {
	type: "history" | "message" | "ack" | "error";
	messages?: unknown[];
	message?: unknown;
	error?: string;
};

export type InboxRoomMessageRecord = {
	id: string;
	conversationId: string;
	senderId: string;
	body: string;
	clientMessageId: string | null;
	createdAt: string;
};

export function dedupeInboxMessages<T extends { id: string; clientMessageId?: string | null }>(messages: T[]) {
	const seen = new Set<string>();
	return messages.filter((message) => {
		const keys = [message.id, message.clientMessageId].filter((key): key is string => Boolean(key));
		if (!keys.length || keys.some((key) => seen.has(key))) return false;
		keys.forEach((key) => seen.add(key));
		return true;
	});
}

export function createInboxSocket(connectionId: string, options: { host?: string; sessionToken?: string } = {}) {
	const host = options.host ?? import.meta.env.VITE_PARTYKIT_HOST;
	if (!host) throw new Error("VITE_PARTYKIT_HOST is not configured.");
	return new PartySocket({
		host,
		party: "conversation",
		room: connectionId,
		query: options.sessionToken ? { sessionToken: options.sessionToken } : undefined,
	});
}
