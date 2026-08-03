import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createPublicBooking } from "./public-booking.server";
import { publicBookingSchema } from "./public-booking.form";

export const createPublicBookingFn = createServerFn({ method: "POST" })
	.validator(publicBookingSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return createPublicBooking(request.headers, data);
	});
