import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createEvent, deleteEvent, listEvents, updateEvent, type EventInput } from "./server";
import { createEventSchema, editEventSchema } from "./form";
import type { CreateEventFormValues, EditEventFormValues } from "./form";
import { withServiceSlug } from "../with-service-slug";
import { endOfDayInZone, isCalendarDate, isValidTimezone, startOfDayInZone } from "#/features/osteopathy/calendar-date";
import { z } from "zod";
const serviceSlugSchema = z.string().trim().min(1);
const eventIdSchema = z.object({ service: serviceSlugSchema, id: z.string().trim().min(1) });

export const listEventsFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: serviceSlugSchema }))
	.handler(async ({ data }) => listEvents(getRequest().headers, data.service));
function toEventInput(data: CreateEventFormValues | EditEventFormValues): EventInput {
	const timezone = data.timezone.trim();
	if (!isValidTimezone(timezone)) throw new Error("Choose a valid time zone, for example Asia/Kolkata.");
	if (!isCalendarDate(data.schedule.startsAt) || !isCalendarDate(data.schedule.endsAt)) throw new Error("Choose the event's start and end dates.");
	return {
		title: data.title,
		description: data.description,
		eventType: data.eventType as EventInput["eventType"],
		format: data.format as EventInput["format"],
		// The event runs from the start of its first day to the end of its last day, in the event's own zone.
		startsAt: startOfDayInZone(data.schedule.startsAt, timezone).getTime(),
		endsAt: endOfDayInZone(data.schedule.endsAt, timezone).getTime(),
		timezone,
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
