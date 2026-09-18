import { createFileRoute } from "@tanstack/react-router";
import { authorizeCommunityRoom } from "#/features/service-community/server";

const INTERNAL_SECRET = process.env.PARTYKIT_INTERNAL_SECRET;

function internalRequest(request: Request) {
	return Boolean(INTERNAL_SECRET) && request.headers.get("x-partykit-secret") === INTERNAL_SECRET;
}

export const Route = createFileRoute("/api/service-community/authorize")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				if (!internalRequest(request)) return new Response("Forbidden", { status: 403 });
				const body = await request.json().catch(() => null);
				const serviceSlug = body && typeof body === "object" && typeof body.serviceSlug === "string" ? body.serviceSlug : "";
				if (!serviceSlug) return Response.json({ error: "serviceSlug is required." }, { status: 400 });
				const headers = new Headers(request.headers);
				const sessionToken = request.headers.get("x-session-token");
				if (sessionToken) headers.set("authorization", `Bearer ${sessionToken}`);
				try {
					return Response.json(await authorizeCommunityRoom(headers, serviceSlug));
				} catch {
					return Response.json({ error: "Unauthorized." }, { status: 401 });
				}
			},
		},
	},
});
