import { createFileRoute } from "@tanstack/react-router";
import { listCommunityHistoryForRoom } from "#/features/service-community/server";

const INTERNAL_SECRET = process.env.PARTYKIT_INTERNAL_SECRET;

export const Route = createFileRoute("/api/service-community/history")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				if (!INTERNAL_SECRET || request.headers.get("x-partykit-secret") !== INTERNAL_SECRET) {
					return new Response("Forbidden", { status: 403 });
				}
				const body = await request.json().catch(() => null);
				const serviceSlug = body && typeof body === "object" && typeof body.serviceSlug === "string" ? body.serviceSlug : "";
				const userId = request.headers.get("x-community-user-id");
				if (!serviceSlug || !userId) return Response.json({ error: "Invalid request." }, { status: 400 });
				const headers = new Headers(request.headers);
				const sessionToken = request.headers.get("x-session-token");
				if (sessionToken) headers.set("authorization", `Bearer ${sessionToken}`);
				try {
					return Response.json(await listCommunityHistoryForRoom(headers, serviceSlug));
				} catch {
					return Response.json({ error: "Unauthorized." }, { status: 401 });
				}
			},
		},
	},
});
