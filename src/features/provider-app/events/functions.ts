import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createEvent, deleteEvent, listEvents, updateEvent, type EventInput } from "./server";
import { createEventSchema, editEventSchema } from "./form";
import type { CreateEventFormValues, EditEventFormValues } from "./form";
import { withServiceSlug } from "../with-service-slug";
import { z } from "zod";
const serviceSlugSchema = z.string().trim().min(1);
const eventIdSchema = z.object({ service: serviceSlugSchema, id: z.string().trim().min(1) });

export const listEventsFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: serviceSlugSchema }))
	.handler(async ({ data }) => listEvents(getRequest().headers, data.service));
function toEventInput(data: CreateEventFormValues | EditEventFormValues): EventInput {
	return {
		title: data.title,
		description: data.description,
		eventType: data.eventType as EventInput["eventType"],
		format: data.format as EventInput["format"],
		startsAt: data.schedule.startsAt.getTime(),
		endsAt: data.schedule.endsAt.getTime(),
		timezone: data.timezone,
		venueName: data.venueName,
		virtualMeetingLink: data.virtualMeetingLink,
		maxCapacity: data.maxCapacity,
		isFree: data.isFree,
		price: data.price,
		currency: data.currency,
		status: data.status as EventInput["status"],
		isPublic: data.isPublic,
	};
}
export const createEventFn = createServerFn({ method: "POST" }).validator(withServiceSlug(createEventSchema)).handler(async ({ data }) => createEvent(getRequest().headers, data.service, toEventInput(data.data)));
export const updateEventFn = createServerFn({ method: "POST" }).validator(withServiceSlug(editEventSchema)).handler(async ({ data }) => updateEvent(getRequest().headers, data.service, data.data.id, toEventInput(data.data)));
export const deleteEventFn = createServerFn({ method: "POST" }).validator(eventIdSchema).handler(async ({ data }) => deleteEvent(getRequest().headers, data.service, data.id));
