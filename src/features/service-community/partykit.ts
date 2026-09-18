import { PartySocket } from "partysocket";

export type CommunityRoomMessage = {
	type: "history" | "message" | "ack" | "error" | "removed";
	messages?: unknown[];
	message?: unknown;
	error?: string;
	/** Set only when `type` is "removed" — the id of the message an admin
	 * just moderated out of the room, broadcast live by
	 * `party/service-community.ts`'s `onRequest` so an already-open client
	 * drops it without waiting for a reconnect. */
	messageId?: string;
};

export type CommunityRoomMessageRecord = {
	id: string;
	serviceId: string;
	senderId: string;
	senderName: string | null;
	body: string;
	clientMessageId: string | null;
	createdAt: string;
};

export function dedupeCommunityMessages<T extends { id: string; clientMessageId?: string | null }>(messages: T[]) {
	const seen = new Set<string>();
	return messages.filter((message) => {
		const keys = [message.id, message.clientMessageId].filter((key): key is string => Boolean(key));
		if (!keys.length || keys.some((key) => seen.has(key))) return false;
		keys.forEach((key) => seen.add(key));
		return true;
	});
}

/** One PartyKit room per Service, keyed by Service slug (stable/immutable —
 * see `serviceTable.slug`), mirroring `createInboxSocket`'s one-room-per-
 * Connection pattern in src/features/inbox/partykit.ts. */
export function createCommunitySocket(serviceSlug: string, options: { host?: string; sessionToken?: string } = {}) {
	const host = options.host ?? import.meta.env.VITE_PARTYKIT_HOST;
	if (!host) throw new Error("VITE_PARTYKIT_HOST is not configured.");
	return new PartySocket({
		host,
		party: "service-community",
		room: serviceSlug,
		query: options.sessionToken ? { sessionToken: options.sessionToken } : undefined,
	});
}
