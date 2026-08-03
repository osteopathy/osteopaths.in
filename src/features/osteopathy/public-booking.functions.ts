import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { createPublicBooking } from "./public-booking.server";

const publicBookingSchema = z.object({
	providerUsername: z.string().trim().min(1),
	name: z.string().trim().min(1),
	phone: z.string().trim().min(1).max(40),
	email: z.string().trim().email().optional(),
	appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
	startTime: z.string().regex(/^\d{2}:\d{2}$/),
	offeringId: z.string().trim().optional(),
	notes: z.string().trim().optional(),
	idempotencyKey: z.string().trim().min(1).max(120),
});

export const createPublicBookingFn = createServerFn({ method: "POST" })
	.validator(publicBookingSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return createPublicBooking(request.headers, data);
	});
