import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createEvent, deleteEvent, listEvents, updateEvent, type EventInput } from "./server";
import { createEventSchema, editEventSchema } from "./form";
import type { CreateEventFormValues, EditEventFormValues } from "./form";
import { z } from "zod";
const eventIdSchema = z.object({ id: z.string().trim().min(1) });

export const listEventsFn = createServerFn({ method: "GET" }).handler(async () => listEvents(getRequest().headers));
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
export const createEventFn = createServerFn({ method: "POST" }).validator(createEventSchema).handler(async ({ data }) => createEvent(getRequest().headers, toEventInput(data)));
export const updateEventFn = createServerFn({ method: "POST" }).validator(editEventSchema).handler(async ({ data }) => updateEvent(getRequest().headers, data.id, toEventInput(data)));
export const deleteEventFn = createServerFn({ method: "POST" }).validator(eventIdSchema).handler(async ({ data }) => deleteEvent(getRequest().headers, data.id));
