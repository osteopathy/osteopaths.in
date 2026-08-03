import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { createAppointment, findAppointmentClient, listAppointments, rescheduleAppointment, transitionAppointment } from "./server";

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

const transitionAppointmentSchema = z.object({
	appointmentId: z.string().trim().min(1),
	status: z.enum(["confirmed", "rejected", "cancelled", "completed", "no-show"]),
	reason: z.string().trim().max(500).optional(),
});

export const transitionAppointmentFn = createServerFn({ method: "POST" })
	.validator(transitionAppointmentSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return transitionAppointment(request.headers, data);
	});

const rescheduleAppointmentSchema = z.object({
	appointmentId: z.string().trim().min(1),
	startAt: z.string().trim().min(1),
	endAt: z.string().trim().min(1),
});

export const rescheduleAppointmentFn = createServerFn({ method: "POST" })
	.validator(rescheduleAppointmentSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return rescheduleAppointment(request.headers, data);
	});
