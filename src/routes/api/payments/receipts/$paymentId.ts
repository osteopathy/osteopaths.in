import { createFileRoute } from "@tanstack/react-router";
import { getPublicPaymentReceipt } from "#/features/payments/razorpay-route.server";

export const Route = createFileRoute("/api/payments/receipts/$paymentId")({
	server: {
		handlers: {
			GET: async ({ request, params }) => {
				const capability = new URL(request.url).searchParams.get("capability") ?? "";
				try {
					return await getPublicPaymentReceipt(params.paymentId, capability);
				} catch {
					return new Response("Receipt not found.", {
						status: 404,
						headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
					});
				}
			},
		},
	},
});
