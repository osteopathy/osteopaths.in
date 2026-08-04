import type { Connection, ConnectionContext, ExecutionContext, Lobby, Room, Server as PartyServer } from "partykit/server";

const HISTORY_LIMIT = 50;
const BODY_LIMIT = 4000;
const HISTORY_KEY = "conversation-history";

type Message = {
	id: string;
	conversationId: string;
	senderId: string;
	body: string;
	clientMessageId: string | null;
	createdAt: string;
};

type SocketState = {
	userId: string;
	conversationId: string;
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

export default class ConversationRoom implements PartyServer {
	readonly options = { hibernate: true };
	private history: Message[] = [];

	static async onBeforeConnect(request: Request, lobby: Lobby, _ctx: ExecutionContext) {
		const url = new URL(request.url);
		const connectionId = url.pathname.split("/").filter(Boolean).at(-1);
		const sessionToken = url.searchParams.get("sessionToken") ?? request.headers.get("x-session-token") ?? "";
		if (!connectionId) return new Response("Connection ID is required.", { status: 400 });
		const secret = lobby.env.PARTYKIT_INTERNAL_SECRET;
		const app = lobby.env.MAIN_APP_URL ?? lobby.env.BETTER_AUTH_URL;
		if (typeof secret !== "string" || typeof app !== "string") return new Response("PartyKit is not configured.", { status: 500 });
		const authHeaders = new Headers({
			"content-type": "application/json",
			"x-partykit-secret": secret,
		});
		if (sessionToken) authHeaders.set("x-session-token", sessionToken);
		if (request.headers.get("cookie")) authHeaders.set("cookie", request.headers.get("cookie")!);
		const authorization = await fetch(`${app.replace(/\/$/, "")}/api/inbox/authorize`, {
			method: "POST",
			headers: authHeaders,
			body: JSON.stringify({ connectionId }),
		});
		if (!authorization.ok) return new Response("Unauthorized", { status: 401 });
		const identity = (await authorization.json()) as { userId?: string; conversationId?: string };
		if (!identity.userId || !identity.conversationId) return new Response("Unauthorized", { status: 401 });
		const headers = new Headers(request.headers);
		headers.set("x-inbox-user-id", identity.userId);
		headers.set("x-inbox-conversation-id", identity.conversationId);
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
		const userId = request.headers.get("x-inbox-user-id");
		const conversationId = request.headers.get("x-inbox-conversation-id");
		if (!userId || !conversationId) {
			connection.close(1008, "Unauthorized");
			return;
		}
		const state: SocketState = {
			userId,
			conversationId,
			sessionToken: request.headers.get("x-session-token") || undefined,
			cookie: request.headers.get("cookie") || undefined,
		};
		connection.setState(state);
		if (!this.history.length) await this.loadHistory(state);
		connection.send(JSON.stringify({ type: "history", messages: this.history }));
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
		const response = await this.callApp("/api/inbox/messages", state, {
			connectionId: this.room.id,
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
		const response = await this.callApp("/api/inbox/history", state, { connectionId: this.room.id });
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
			"x-inbox-user-id": state.userId,
		});
		if (state.sessionToken) headers.set("x-session-token", state.sessionToken);
		if (state.cookie) headers.set("cookie", state.cookie);
		return fetch(`${appUrl(this.room.env)}${path}`, { method: "POST", headers, body: JSON.stringify(payload) });
	}
}
