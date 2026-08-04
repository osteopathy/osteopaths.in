import { createFileRoute } from "@tanstack/react-router";
import { sendMessageByConnection } from "#/features/inbox/server";

const INTERNAL_SECRET = process.env.PARTYKIT_INTERNAL_SECRET;

export const Route = createFileRoute("/api/inbox/messages")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				if (!INTERNAL_SECRET || request.headers.get("x-partykit-secret") !== INTERNAL_SECRET) {
					return new Response("Forbidden", { status: 403 });
				}
				const body = await request.json().catch(() => null);
				const connectionId = body && typeof body === "object" && typeof body.connectionId === "string" ? body.connectionId : "";
				const userId = request.headers.get("x-inbox-user-id");
				const messageBody = body && typeof body === "object" && typeof body.body === "string" ? body.body : "";
				const clientMessageId = body && typeof body === "object" && typeof body.clientMessageId === "string" ? body.clientMessageId : undefined;
				if (!connectionId || !userId || !messageBody) return Response.json({ error: "Invalid request." }, { status: 400 });
				const headers = new Headers(request.headers);
				const sessionToken = request.headers.get("x-session-token");
				if (sessionToken) headers.set("authorization", `Bearer ${sessionToken}`);
				try {
					return Response.json(await sendMessageByConnection(headers, connectionId, { body: messageBody, clientMessageId }));
				} catch {
					return Response.json({ error: "Unable to send message." }, { status: 400 });
				}
			},
		},
	},
});
