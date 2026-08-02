import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createEvent, deleteEvent, listEvents, updateEvent } from "./server";

export const listEventsFn = createServerFn({ method: "GET" }).handler(async () => listEvents(getRequest().headers));
export const createEventFn = createServerFn({ method: "POST" }).handler(async ({ data }) => {
	if (!data) throw new Error("Event data is required.");
	return createEvent(getRequest().headers, data);
});
export const updateEventFn = createServerFn({ method: "POST" }).handler(async ({ data }) => {
	if (!data?.id) throw new Error("Event id is required.");
	return updateEvent(getRequest().headers, data.id, data);
});
export const deleteEventFn = createServerFn({ method: "POST" }).handler(async ({ data }) => {
	if (!data?.id) throw new Error("Event id is required.");
	return deleteEvent(getRequest().headers, data.id);
});
