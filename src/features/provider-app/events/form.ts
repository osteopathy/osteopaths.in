import type { FieldRecord } from "#/components/form/config";
import type { EventRecord } from "./server";

export function createEventFields(event?: EventRecord | null): FieldRecord {
	return {
		title: { type: "text", label: "Event title", required: true, defaultValue: event?.title ?? "" },
		description: { type: "textarea", label: "Description", required: true, defaultValue: event?.description ?? "" },
		eventType: { type: "select", label: "Event type", defaultValue: event?.eventType ?? "workshop", items: ["workshop", "seminar", "webinar", "certification", "group-session", "meetup", "conference", "other"].map((value) => ({ value, label: value.replaceAll("-", " ") })) },
		format: { type: "select", label: "Format", defaultValue: event?.format ?? "in-person", items: [{ value: "in-person", label: "In person" }, { value: "virtual", label: "Virtual" }, { value: "hybrid", label: "Hybrid" }] },
		schedule: {
			startsAt: { type: "date", label: "Starts", required: true, defaultValue: event?.startsAt ?? new Date(Date.now() + 86400000) },
			endsAt: { type: "date", label: "Ends", required: true, defaultValue: event?.endsAt ?? new Date(Date.now() + 90000000) },
		},
		timezone: { type: "text", label: "Timezone", required: true, defaultValue: event?.timezone ?? "Asia/Kolkata" },
		venueName: { type: "text", label: "Venue name", defaultValue: event?.venueName ?? "" },
		virtualMeetingLink: { type: "text", label: "Virtual meeting link", defaultValue: event?.virtualMeetingLink ?? "" },
		maxCapacity: { type: "number", label: "Maximum capacity", defaultValue: event?.maxCapacity ?? "" },
		isFree: { type: "checkbox", label: "Free event", defaultValue: event?.isFree ?? true },
		price: { type: "number", label: "Price", defaultValue: event?.price ?? 0 },
		currency: { type: "text", label: "Currency", defaultValue: event?.currency ?? "INR" },
		status: { type: "select", label: "Status", defaultValue: event?.status ?? "draft", items: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }, { value: "cancelled", label: "Cancelled" }] },
		isPublic: { type: "checkbox", label: "Show on public profile", defaultValue: event?.isPublic ?? true },
	};
}
