import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { createAppointment, findAppointmentClient, getAppointmentDefaultRange, getAppointmentEditorOptions, getAvailableAppointmentDates, getAvailableAppointmentTimes, listAppointmentImpactAlerts, listAppointments, rescheduleAppointment, transitionAppointment } from "./server";
import { createAppointmentSchema, editAppointmentSchema } from "./form";
import { withServiceSlug } from "../with-service-slug";

const serviceSlugSchema = z.string().trim().min(1);

const appointmentListFiltersSchema = z.object({
	service: serviceSlugSchema,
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
		return listAppointments(request.headers, data.service, data);
	});

export const appointmentDefaultRangeFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: serviceSlugSchema }))
	.handler(async ({ data }) => getAppointmentDefaultRange(getRequest().headers, data.service));

const appointmentClientLookupSchema = z.object({ service: serviceSlugSchema, phone: z.string().trim().max(40) });

export const findAppointmentClientFn = createServerFn({ method: "GET" })
	.validator(appointmentClientLookupSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return findAppointmentClient(request.headers, data.service, data.phone);
	});

function formatAppointmentTimestamps(data: {
	date: string;
	startAt: string;
}) {
	// The day is a plain YYYY-MM-DD string and the time is the provider's own, so the server reads both in the provider's zone.
	return {
		startAt: `${data.date}T${data.startAt}:00`,
	};
}

export const appointmentEditorOptionsFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: serviceSlugSchema, appointmentId: z.string().trim().min(1).optional() }))
	.handler(async ({ data }) => getAppointmentEditorOptions(getRequest().headers, data.service, data.appointmentId));

export const availableAppointmentTimesFn = createServerFn({ method: "GET" })
	.validator(z.object({
		service: serviceSlugSchema,
		date: z.string().trim(),
		offeringId: z.string().trim().optional(),
		locationId: z.string().trim().optional(),
		appointmentId: z.string().trim().optional(),
	}))
	.handler(async ({ data }) => {
		const { service, ...input } = data;
		return getAvailableAppointmentTimes(getRequest().headers, service, input);
	});

export const availableAppointmentDatesFn = createServerFn({ method: "GET" })
	.validator(z.object({
		service: serviceSlugSchema,
		offeringId: z.string().trim().optional(),
		locationId: z.string().trim().optional(),
		appointmentId: z.string().trim().optional(),
		durationMinutes: z.number().int().positive().max(480).optional(),
		pages: z.number().int().min(1).max(7).optional(),
	}))
	.handler(async ({ data }) => {
		const { service, ...input } = data;
		return getAvailableAppointmentDates(getRequest().headers, service, input);
	});

export const listAppointmentImpactAlertsFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: serviceSlugSchema }))
	.handler(async ({ data }) => listAppointmentImpactAlerts(getRequest().headers, data.service));

export const createAppointmentFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(createAppointmentSchema))
	.handler(async ({ data }) => {
		const request = getRequest();
		const timestamps = formatAppointmentTimestamps(data.data);
		return createAppointment(request.headers, data.service, {
			name: data.data.name,
			email: data.data.email,
			phone: data.data.phone,
			startAt: timestamps.startAt,
			durationMinutes: Number(data.data.durationMinutes),
			offeringId: data.data.offeringId === "none" ? undefined : data.data.offeringId,
			locationId: data.data.locationId === "none" ? undefined : data.data.locationId,
			notes: data.data.notes,
		});
	});

const transitionAppointmentSchema = z.object({
	service: serviceSlugSchema,
	appointmentId: z.string().trim().min(1),
	status: z.enum(["confirmed", "rejected", "cancelled", "completed", "no-show"]),
	reason: z.string().trim().max(500).optional(),
});

export const transitionAppointmentFn = createServerFn({ method: "POST" })
	.validator(transitionAppointmentSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return transitionAppointment(request.headers, data.service, data);
	});

export const rescheduleAppointmentFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(editAppointmentSchema))
	.handler(async ({ data }) => {
		const request = getRequest();
		const timestamps = formatAppointmentTimestamps(data.data);
		return rescheduleAppointment(request.headers, data.service, {
			appointmentId: data.data.appointmentId,
			startAt: timestamps.startAt,
			durationMinutes: Number(data.data.durationMinutes),
			offeringId: data.data.offeringId === "none" ? undefined : data.data.offeringId,
			locationId: data.data.locationId === "none" ? undefined : data.data.locationId,
		});
	});
