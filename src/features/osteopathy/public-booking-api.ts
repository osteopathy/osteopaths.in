import type { BookingError, PublicBookingResult } from "./public-booking.server";

/** Origins allowed to call the public booking API from a browser, from a comma-separated env var. */
export function allowedBookingOrigins(raw = process.env.PUBLIC_BOOKING_ALLOWED_ORIGINS) {
	return (raw ?? "https://q1b.dev").split(",").map((origin) => origin.trim()).filter(Boolean);
}

export function bookingCorsHeaders(request: Request, allowed = allowedBookingOrigins()) {
	const headers = new Headers({ Vary: "Origin" });
	const origin = request.headers.get("origin");
	if (origin && allowed.includes(origin)) {
		headers.set("Access-Control-Allow-Origin", origin);
		headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
		headers.set("Access-Control-Allow-Headers", "content-type");
		headers.set("Access-Control-Max-Age", "86400");
	}
	return headers;
}

export function bookingJson(request: Request, body: unknown, status = 200) {
	const headers = bookingCorsHeaders(request);
	headers.set("Cache-Control", "no-store");
	return Response.json(body, { status, headers });
}

const ERROR_STATUS: Record<BookingError["code"], number> = {
	validation: 400,
	provider_unavailable: 404,
	slot_unavailable: 409,
	duplicate_replay: 409,
	persistence: 500,
	delivery: 502,
};

// Matched structurally so this module never imports the database layer behind public-booking.server.
function isBookingError(error: unknown): error is BookingError {
	return error instanceof Error && error.name === "BookingError" && (error as BookingError).code in ERROR_STATUS;
}

export function bookingErrorResponse(request: Request, error: unknown) {
	if (isBookingError(error)) {
		return bookingJson(request, { error: { code: error.code, policyCode: error.policyCode ?? null, message: error.message } }, ERROR_STATUS[error.code]);
	}
	return bookingJson(request, { error: { code: "unknown", policyCode: null, message: "Something went wrong. Please try again." } }, 500);
}

/** What an external site needs after booking - never the whole appointment row, which carries client details. */
export function publicBookingResponseBody(result: PublicBookingResult) {
	return {
		mode: result.mode,
		whatsappNumber: result.whatsappNumber,
		deliveryStatus: result.deliveryStatus,
		replayed: result.replayed,
		appointment: result.appointment
			? { id: result.appointment.id, status: result.appointment.status, startAt: result.appointment.startAt, endAt: result.appointment.endAt }
			: null,
	};
}
