import { createFileRoute } from "@tanstack/react-router";
import { sendCommunityMessageForRoom } from "#/features/service-community/server";

const INTERNAL_SECRET = process.env.PARTYKIT_INTERNAL_SECRET;

export const Route = createFileRoute("/api/service-community/messages")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				if (!INTERNAL_SECRET || request.headers.get("x-partykit-secret") !== INTERNAL_SECRET) {
					return new Response("Forbidden", { status: 403 });
				}
				const body = await request.json().catch(() => null);
				const serviceSlug = body && typeof body === "object" && typeof body.serviceSlug === "string" ? body.serviceSlug : "";
				const userId = request.headers.get("x-community-user-id");
				const messageBody = body && typeof body === "object" && typeof body.body === "string" ? body.body : "";
				const clientMessageId = body && typeof body === "object" && typeof body.clientMessageId === "string" ? body.clientMessageId : undefined;
				if (!serviceSlug || !userId || !messageBody) return Response.json({ error: "Invalid request." }, { status: 400 });
				const headers = new Headers(request.headers);
				const sessionToken = request.headers.get("x-session-token");
				if (sessionToken) headers.set("authorization", `Bearer ${sessionToken}`);
				try {
					return Response.json(await sendCommunityMessageForRoom(headers, serviceSlug, { body: messageBody, clientMessageId }));
				} catch {
					return Response.json({ error: "Unable to send message." }, { status: 400 });
				}
			},
		},
	},
});
