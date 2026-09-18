import type { Connection, ConnectionContext, ExecutionContext, Lobby, PartyRequest, Room, Server as PartyServer } from "partykit/server";

const HISTORY_LIMIT = 50;
const BODY_LIMIT = 4000;
const HISTORY_KEY = "service-community-history";

type Message = {
	id: string;
	serviceId: string;
	senderId: string;
	senderName: string | null;
	body: string;
	clientMessageId: string | null;
	createdAt: string;
};

type SocketState = {
	userId: string;
	serviceSlug: string;
	canPost: boolean;
	sessionToken?: string;
	cookie?: string;
};

function text(message: string | ArrayBuffer | ArrayBufferView) {
	if (typeof message !== "string") throw new Error("Messages must be plain text.");
	return message;
}

function appUrl(env: Record<string, unknown>) {
	const value = env.MAIN_APP_URL ?? env.BETTER_AUTH_URL;
	if (typeof value !== "string" || !value) throw new Error("MAIN_APP_URL is not configured.");
	return value.replace(/\/$/, "");
}

/**
 * One PartyKit room per Service — the community room's realtime transport.
 * Mirrors `party/conversation.ts` (ConversationRoom) structure exactly
 * (history-in-Durable-Object-storage, authorize callback, broadcast-except-
 * sender) but keyed by Service slug instead of a 2-party connectionId, and
 * additionally re-checks the connecting user's membership status on every
 * connect (not just once at authorize time) is enforced server-side by
 * `/api/service-community/*` — a `muted` member can connect and read but
 * `onMessage` is rejected for them by the app server, same as a `removed`/
 * `left` member is rejected by the authorize callback outright.
 */
export default class ServiceCommunityRoom implements PartyServer {
	readonly options = { hibernate: true };
	private history: Message[] = [];

	static async onBeforeConnect(request: Request, lobby: Lobby, _ctx: ExecutionContext) {
		const url = new URL(request.url);
		const serviceSlug = url.pathname.split("/").filter(Boolean).at(-1);
		const sessionToken = url.searchParams.get("sessionToken") ?? request.headers.get("x-session-token") ?? "";
		if (!serviceSlug) return new Response("Service slug is required.", { status: 400 });
		const secret = lobby.env.PARTYKIT_INTERNAL_SECRET;
		const app = lobby.env.MAIN_APP_URL ?? lobby.env.BETTER_AUTH_URL;
		if (typeof secret !== "string" || typeof app !== "string") return new Response("PartyKit is not configured.", { status: 500 });
		const authHeaders = new Headers({
			"content-type": "application/json",
			"x-partykit-secret": secret,
		});
		if (sessionToken) authHeaders.set("x-session-token", sessionToken);
		if (request.headers.get("cookie")) authHeaders.set("cookie", request.headers.get("cookie")!);
		const authorization = await fetch(`${app.replace(/\/$/, "")}/api/service-community/authorize`, {
			method: "POST",
			headers: authHeaders,
			body: JSON.stringify({ serviceSlug }),
		});
		if (!authorization.ok) return new Response("Unauthorized", { status: 401 });
		const identity = (await authorization.json()) as { userId?: string; serviceSlug?: string; canPost?: boolean };
		if (!identity.userId || !identity.serviceSlug) return new Response("Unauthorized", { status: 401 });
		const headers = new Headers(request.headers);
		headers.set("x-community-user-id", identity.userId);
		headers.set("x-community-service-slug", identity.serviceSlug);
		headers.set("x-community-can-post", identity.canPost ? "1" : "0");
		if (sessionToken) headers.set("x-session-token", sessionToken);
		return new Request(request, { headers });
	}

	constructor(readonly room: Room) {
	}

	async onStart() {
		this.history = (await this.room.storage.get<Message[]>(HISTORY_KEY)) ?? [];
	}

	async onConnect(connection: Connection, context: ConnectionContext) {
		const request = context.request;
		const userId = request.headers.get("x-community-user-id");
		const serviceSlug = request.headers.get("x-community-service-slug");
		if (!userId || !serviceSlug) {
			connection.close(1008, "Unauthorized");
			return;
		}
		const state: SocketState = {
			userId,
			serviceSlug,
			canPost: request.headers.get("x-community-can-post") === "1",
			sessionToken: request.headers.get("x-session-token") || undefined,
			cookie: request.headers.get("cookie") || undefined,
		};
		connection.setState(state);
		// Always re-fetch from the DB rather than trusting `this.history` —
		// the DO's own cache never learns about admin-moderated removals on
		// its own (see `removeCommunityMessage` in
		// src/features/admin/services/community.server.ts), so a stale
		// cached copy of a removed message would otherwise be served to
		// every newly-connecting client until it aged out of the 50-message
		// window. The extra DB read per connect is worth the correctness.
		await this.loadHistory(state);
		connection.send(JSON.stringify({ type: "history", messages: this.history }));
	}

	/**
	 * Server-to-party callback, the mirror image of the app-facing
	 * `/api/service-community/*` routes this room itself calls (party ->
	 * app). Used by `removeCommunityMessage` (src/features/admin/services/
	 * community.server.ts) to tell already-connected sockets a message was
	 * removed — new connections already get a correct view via the always-
	 * fresh `onConnect` history fetch above, so this only needs to reach
	 * live clients.
	 */
	async onRequest(request: PartyRequest): Promise<Response> {
		const secret = this.room.env.PARTYKIT_INTERNAL_SECRET;
		if (typeof secret !== "string" || !secret || request.headers.get("x-partykit-secret") !== secret) {
			return new Response("Forbidden", { status: 403 });
		}
		let input: { type?: string; messageId?: string };
		try {
			input = (await request.json()) as typeof input;
		} catch {
			return new Response("Invalid request.", { status: 400 });
		}
		if (input.type !== "removed" || !input.messageId) {
			return new Response("Invalid request.", { status: 400 });
		}
		this.history = this.history.filter((message) => message.id !== input.messageId);
		await this.room.storage.put(HISTORY_KEY, this.history);
		this.room.broadcast(JSON.stringify({ type: "removed", messageId: input.messageId }));
		return Response.json({ ok: true });
	}

	async onMessage(message: string | ArrayBuffer | ArrayBufferView, sender: Connection<SocketState>) {
		const state = sender.state;
		if (!state) return;
		let input: { type?: string; body?: string; clientMessageId?: string };
		try {
			input = JSON.parse(text(message)) as typeof input;
		} catch {
			sender.send(JSON.stringify({ type: "error", error: "Invalid message." }));
			return;
		}
		const body = input.body?.trim() ?? "";
		if (input.type !== "message" || !body || body.length > BODY_LIMIT) {
			sender.send(JSON.stringify({ type: "error", error: "Message body is invalid." }));
			return;
		}
		if (!state.canPost) {
			sender.send(JSON.stringify({ type: "error", error: "You can't post in this community room." }));
			return;
		}
		const response = await this.callApp("/api/service-community/messages", state, {
			serviceSlug: this.room.id,
			body,
			clientMessageId: input.clientMessageId?.trim() || undefined,
		});
		if (!response.ok) {
			sender.send(JSON.stringify({ type: "error", error: "Unable to send message." }));
			return;
		}
		const messageRecord = (await response.json()) as Message;
		this.history = [...this.history, messageRecord].slice(-HISTORY_LIMIT);
		await this.room.storage.put(HISTORY_KEY, this.history);
		this.room.broadcast(JSON.stringify({ type: "message", message: messageRecord }), [sender.id]);
		sender.send(JSON.stringify({ type: "ack", message: messageRecord }));
	}

	private async loadHistory(state: SocketState) {
		const response = await this.callApp("/api/service-community/history", state, { serviceSlug: this.room.id });
		if (response.ok) {
			const result = (await response.json()) as { messages?: Message[] };
			this.history = (result.messages ?? []).slice(-HISTORY_LIMIT);
			await this.room.storage.put(HISTORY_KEY, this.history);
		}
	}

	private async callApp(path: string, state: SocketState, payload: unknown) {
		const secret = this.room.env.PARTYKIT_INTERNAL_SECRET;
		if (typeof secret !== "string" || !secret) throw new Error("PARTYKIT_INTERNAL_SECRET is not configured.");
		const headers = new Headers({
			"content-type": "application/json",
			"x-partykit-secret": secret,
			"x-community-user-id": state.userId,
		});
		if (state.sessionToken) headers.set("x-session-token", state.sessionToken);
		if (state.cookie) headers.set("cookie", state.cookie);
		return fetch(`${appUrl(this.room.env)}${path}`, { method: "POST", headers, body: JSON.stringify(payload) });
	}
}
