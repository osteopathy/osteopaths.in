import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createPublicBooking, getPublicBookingAvailability } from "./public-booking.server";
import { publicBookingSchema } from "./public-booking.form";

export const createPublicBookingFn = createServerFn({ method: "POST" })
	.validator(publicBookingSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return createPublicBooking(request.headers, data);
	});

export const getPublicBookingAvailabilityFn = createServerFn({ method: "GET" })
	.validator((data: { providerUsername: string; durationMinutes: number }) => ({
		providerUsername: data.providerUsername.trim(),
		durationMinutes: data.durationMinutes,
	}))
	.handler(async ({ data }) => getPublicBookingAvailability(data.providerUsername, data.durationMinutes));
