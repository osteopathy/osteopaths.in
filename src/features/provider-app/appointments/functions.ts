import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { createAppointment, findAppointmentClient, listAppointments } from "./server";

const appointmentListFiltersSchema = z.object({
	from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
	to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
	status: z.enum([
		"requested",
		"pending",
		"accepted",
		"confirmed",
		"rejected",
		"withdrawn",
		"cancelled",
		"completed",
		"no-show",
	]).optional(),
});

export const listAppointmentsFn = createServerFn({ method: "GET" })
	.validator(appointmentListFiltersSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return listAppointments(request.headers, data);
	});

const appointmentClientLookupSchema = z.object({ phone: z.string().trim().max(40) });

export const findAppointmentClientFn = createServerFn({ method: "GET" })
	.validator(appointmentClientLookupSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return findAppointmentClient(request.headers, data.phone);
	});

const createAppointmentSchema = z.object({
	name: z.string().trim().min(1),
	email: z.string().trim().optional(),
	phone: z.string().trim().min(1).max(40),
	startAt: z.string().trim().min(1),
	endAt: z.string().trim().min(1),
	offeringId: z.string().trim().optional(),
	notes: z.string().trim().optional(),
});

export const createAppointmentFn = createServerFn({ method: "POST" })
	.validator(createAppointmentSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return createAppointment(request.headers, data);
	});
