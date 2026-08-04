import { createFileRoute } from "@tanstack/react-router";
import { authorizeInboxConnectionByConnection } from "#/features/inbox/server";

const INTERNAL_SECRET = process.env.PARTYKIT_INTERNAL_SECRET;

function internalRequest(request: Request) {
	return Boolean(INTERNAL_SECRET) && request.headers.get("x-partykit-secret") === INTERNAL_SECRET;
}

export const Route = createFileRoute("/api/inbox/authorize")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				if (!internalRequest(request)) return new Response("Forbidden", { status: 403 });
				const body = await request.json().catch(() => null);
				const connectionId = body && typeof body === "object" && typeof body.connectionId === "string" ? body.connectionId : "";
				if (!connectionId) return Response.json({ error: "connectionId is required." }, { status: 400 });
				const headers = new Headers(request.headers);
				const sessionToken = request.headers.get("x-session-token");
				if (sessionToken) headers.set("authorization", `Bearer ${sessionToken}`);
				try {
					return Response.json(await authorizeInboxConnectionByConnection(headers, connectionId));
				} catch {
					return Response.json({ error: "Unauthorized." }, { status: 401 });
				}
			},
		},
	},
});
