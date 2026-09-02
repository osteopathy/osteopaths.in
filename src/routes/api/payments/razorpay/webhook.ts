import { createFileRoute } from "@tanstack/react-router";
import { handleRazorpayWebhook } from "#/features/payments/razorpay-route.server";

export const Route = createFileRoute("/api/payments/razorpay/webhook")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				const signature = request.headers.get("x-razorpay-signature") ?? "";
				const eventId = request.headers.get("x-razorpay-event-id") ?? "";
				const rawBody = await request.text();
				try {
					const result = await handleRazorpayWebhook(rawBody, signature, eventId);
					return Response.json(result, { status: 200 });
				} catch (error) {
					const message = error instanceof Error ? error.message : "Webhook rejected.";
					const status = message.startsWith("Invalid Razorpay") || message.startsWith("Razorpay is not configured") ? 401 : 400;
					return Response.json({ error: status === 401 ? "Unauthorized." : message }, { status });
				}
			},
		},
	},
});
