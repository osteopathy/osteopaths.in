import { DEFAULT_TIME_ZONE } from "#/lib/time-zone";
import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";

const eventTypes = ["workshop", "seminar", "webinar", "certification", "group-session", "meetup", "conference", "other"];
const eventTypeItems = eventTypes.map((value) => ({ value, label: value.replaceAll("-", " ") }));

const eventBaseFields = {
	title: { type: "text", label: "Event title", required: true },
	description: { type: "textarea", label: "Description", required: true },
	eventType: { type: "native-select", label: "Event type", defaultValue: "workshop", items: eventTypeItems },
	format: { type: "native-select", label: "Format", defaultValue: "in-person", items: [{ value: "in-person", label: "In person" }, { value: "virtual", label: "Virtual" }, { value: "hybrid", label: "Hybrid" }] },
	schedule: {
		type: "fieldset",
		label: "Schedule",
		fields: {
			startsAt: { type: "calendar-date", label: "Starts", required: true },
			endsAt: { type: "calendar-date", label: "Ends", required: true },
		},
	},
	timezone: { type: "text", label: "Timezone", required: true, defaultValue: DEFAULT_TIME_ZONE },
	venueName: { type: "text", label: "Venue name" },
	virtualMeetingLink: { type: "text", label: "Virtual meeting link" },
	maxCapacity: { type: "number", label: "Maximum capacity" },
	isFree: { type: "checkbox", label: "Free event", defaultValue: true },
	price: { type: "number", label: "Price", defaultValue: 0 },
	currency: { type: "text", label: "Currency", defaultValue: "INR" },
	status: { type: "native-select", label: "Status", defaultValue: "draft", items: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }, { value: "cancelled", label: "Cancelled" }] },
	isPublic: { type: "checkbox", label: "Show on public profile", defaultValue: true },
} satisfies FieldRecord;

export const createEventFields = eventBaseFields;
export const editEventFields = { id: { type: "hidden", required: true }, ...eventBaseFields } satisfies FieldRecord;
export const createEventSchema = defineForm(createEventFields);
export const editEventSchema = defineForm(editEventFields);
export type CreateEventFormValues = (typeof createEventSchema)["~standard"]["types"]["output"];
export type EditEventFormValues = (typeof editEventSchema)["~standard"]["types"]["output"];
