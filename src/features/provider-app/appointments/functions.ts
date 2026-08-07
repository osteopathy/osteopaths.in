import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { createAppointment, findAppointmentClient, getAppointmentEditorOptions, listAppointmentImpactAlerts, listAppointments, rescheduleAppointment, transitionAppointment } from "./server";
import { createAppointmentSchema, editAppointmentSchema } from "./form";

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

function formatAppointmentDate(value: Date) {
	const year = value.getFullYear();
	const month = String(value.getMonth() + 1).padStart(2, "0");
	const day = String(value.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

function formatAppointmentTimestamps(data: {
	date: Date;
	startAt: string;
}) {
	const date = formatAppointmentDate(data.date);
	return {
		startAt: `${date}T${data.startAt}:00`,
	};
}

export const appointmentEditorOptionsFn = createServerFn({ method: "GET" })
	.validator(z.object({ appointmentId: z.string().trim().min(1).optional() }))
	.handler(async ({ data }) => getAppointmentEditorOptions(getRequest().headers, data.appointmentId));

export const listAppointmentImpactAlertsFn = createServerFn({ method: "GET" })
	.handler(async () => listAppointmentImpactAlerts(getRequest().headers));

export const createAppointmentFn = createServerFn({ method: "POST" })
	.validator(createAppointmentSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		const timestamps = formatAppointmentTimestamps(data);
		return createAppointment(request.headers, {
			name: data.name,
			email: data.email,
			phone: data.phone,
			startAt: timestamps.startAt,
			endAt: timestamps.startAt,
			offeringId: data.offeringId === "none" ? undefined : data.offeringId,
			locationId: data.locationId === "none" ? undefined : data.locationId,
			notes: data.notes,
		});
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

export const rescheduleAppointmentFn = createServerFn({ method: "POST" })
	.validator(editAppointmentSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		const timestamps = formatAppointmentTimestamps(data);
		return rescheduleAppointment(request.headers, {
			appointmentId: data.appointmentId,
			startAt: timestamps.startAt,
			endAt: timestamps.startAt,
			offeringId: data.offeringId === "none" ? undefined : data.offeringId,
			locationId: data.locationId === "none" ? undefined : data.locationId,
		});
	});
