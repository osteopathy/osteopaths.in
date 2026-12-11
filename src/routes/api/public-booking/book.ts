import { createFileRoute } from "@tanstack/react-router";
import {
	bookingCorsHeaders,
	bookingErrorResponse,
	bookingJson,
	publicBookingResponseBody,
} from "#/features/osteopathy/public-booking-api";
import { createPublicBooking, type PublicBookingInput } from "#/features/osteopathy/public-booking.server";

const text = (value: unknown) => (typeof value === "string" ? value : "");

export const Route = createFileRoute("/api/public-booking/book")({
	server: {
		handlers: {
			OPTIONS: ({ request }) => new Response(null, { status: 204, headers: bookingCorsHeaders(request) }),
			POST: async ({ request }) => {
				const body: unknown = await request.json().catch(() => null);
				if (!body || typeof body !== "object") {
					return bookingJson(request, { error: { code: "validation", policyCode: null, message: "Send a JSON body." } }, 400);
				}
				const data = body as Record<string, unknown>;
				const input: PublicBookingInput = {
					providerUsername: text(data.providerUsername),
					name: text(data.name),
					phone: text(data.phone),
					email: text(data.email),
					appointmentDate: text(data.appointmentDate),
					startTime: text(data.startTime),
					offeringId: text(data.offeringId) || undefined,
					locationId: text(data.locationId) || undefined,
					notes: text(data.notes),
					idempotencyKey: text(data.idempotencyKey),
					phoneVerificationToken: text(data.phoneVerificationToken),
				};
				try {
					return bookingJson(request, publicBookingResponseBody(await createPublicBooking(request.headers, input)));
				} catch (error) {
					return bookingErrorResponse(request, error);
				}
			},
		},
	},
});
