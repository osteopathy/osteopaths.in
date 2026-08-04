import { createFileRoute } from "@tanstack/react-router";
import { listMessagesByConnection } from "#/features/inbox/server";

const INTERNAL_SECRET = process.env.PARTYKIT_INTERNAL_SECRET;

export const Route = createFileRoute("/api/inbox/history")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				if (!INTERNAL_SECRET || request.headers.get("x-partykit-secret") !== INTERNAL_SECRET) {
					return new Response("Forbidden", { status: 403 });
				}
				const body = await request.json().catch(() => null);
				const connectionId = body && typeof body === "object" && typeof body.connectionId === "string" ? body.connectionId : "";
				const userId = request.headers.get("x-inbox-user-id");
				if (!connectionId || !userId) return Response.json({ error: "Invalid request." }, { status: 400 });
				const headers = new Headers(request.headers);
				const sessionToken = request.headers.get("x-session-token");
				if (sessionToken) headers.set("authorization", `Bearer ${sessionToken}`);
				try {
					return Response.json(await listMessagesByConnection(headers, connectionId));
				} catch {
					return Response.json({ error: "Unauthorized." }, { status: 401 });
				}
			},
		},
	},
});
