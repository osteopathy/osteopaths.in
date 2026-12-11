import { createFileRoute } from "@tanstack/react-router";
import { bookingCorsHeaders, bookingErrorResponse, bookingJson } from "#/features/osteopathy/public-booking-api";
import { getPublicBookingAvailability } from "#/features/osteopathy/public-booking.server";

export const Route = createFileRoute("/api/public-booking/availability")({
	server: {
		handlers: {
			OPTIONS: ({ request }) => new Response(null, { status: 204, headers: bookingCorsHeaders(request) }),
			GET: async ({ request }) => {
				const url = new URL(request.url);
				const provider = url.searchParams.get("provider")?.trim();
				if (!provider) return bookingJson(request, { error: { code: "validation", policyCode: null, message: "provider is required." } }, 400);
				try {
					const availability = await getPublicBookingAvailability(
						provider,
						url.searchParams.get("locationId")?.trim() || undefined,
						url.searchParams.get("offeringId")?.trim() || undefined,
						url.searchParams.get("startDate")?.trim() || undefined,
					);
					return bookingJson(request, availability);
				} catch (error) {
					return bookingErrorResponse(request, error);
				}
			},
		},
	},
});
