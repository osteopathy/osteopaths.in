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
	.validator((data: { providerUsername: string; locationId?: string; offeringId?: string; startDate?: string }) => ({
		providerUsername: data.providerUsername.trim(),
		locationId: data.locationId?.trim() || undefined,
		offeringId: data.offeringId?.trim() || undefined,
		startDate: data.startDate,
	}))
	.handler(async ({ data }) => getPublicBookingAvailability(data.providerUsername, data.locationId, data.offeringId, data.startDate));
