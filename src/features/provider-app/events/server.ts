import { DEFAULT_TIME_ZONE } from "#/lib/time-zone";
import { and, asc, eq } from "drizzle-orm";
import { db } from "#/db";
import { eventOrganizerTable, eventTable } from "#/db/schema";
import { requireOsteopathyProvider } from "../provider-access.server";

export type EventInput = {
	title: string;
	description: string;
	eventType: "workshop" | "seminar" | "webinar" | "certification" | "group-session" | "meetup" | "conference" | "other";
	format: "in-person" | "virtual" | "hybrid";
	startsAt: number;
	endsAt: number;
	timezone: string;
	venueName?: string;
	virtualMeetingLink?: string;
	maxCapacity?: number | null;
	isFree: boolean;
	price?: number | null;
	currency?: string;
	status?: "draft" | "published" | "cancelled" | "completed" | "postponed";
	isPublic: boolean;
};

export type EventRecord = Omit<EventInput, "startsAt" | "endsAt"> & { id: string; slug: string; startsAt: Date; endsAt: Date };

function slugify(value: string) {
	return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "event";
}

function normalizeEventInput(input: EventInput) {
	const title = input.title?.trim();
	const description = input.description?.trim();
	if (!title) throw new Error("Event title is required.");
	if (!description) throw new Error("Event description is required.");
	if (!Number.isFinite(input.startsAt) || !Number.isFinite(input.endsAt) || input.endsAt <= input.startsAt) throw new Error("Event end must be after its start.");
	if (input.format !== "virtual" && !input.venueName?.trim()) throw new Error("Venue name is required for in-person events.");
	if ((input.format === "virtual" || input.format === "hybrid") && !input.virtualMeetingLink?.trim()) throw new Error("A meeting link is required for virtual events.");
	return {
		title,
		description,
		eventType: input.eventType,
		format: input.format,
		startsAt: new Date(input.startsAt),
		endsAt: new Date(input.endsAt),
		timezone: input.timezone?.trim() || DEFAULT_TIME_ZONE,
		venueName: input.venueName?.trim() || null,
		virtualMeetingLink: input.virtualMeetingLink?.trim() || null,
		maxCapacity: input.maxCapacity == null || !Number.isFinite(input.maxCapacity) ? null : input.maxCapacity,
		isFree: Boolean(input.isFree),
		price: input.isFree ? null : input.price ?? 0,
		currency: input.currency?.trim().toUpperCase() || "INR",
		status: input.status ?? "draft",
		isPublic: Boolean(input.isPublic),
	};
}

const eventSelection = {
	id: eventTable.id,
	slug: eventTable.slug,
	title: eventTable.title,
	description: eventTable.description,
	eventType: eventTable.eventType,
	format: eventTable.format,
	startsAt: eventTable.startsAt,
	endsAt: eventTable.endsAt,
	timezone: eventTable.timezone,
	venueName: eventTable.venueName,
	virtualMeetingLink: eventTable.virtualMeetingLink,
	maxCapacity: eventTable.maxCapacity,
	isFree: eventTable.isFree,
	price: eventTable.price,
	currency: eventTable.currency,
	status: eventTable.status,
	isPublic: eventTable.isPublic,
};

async function getOwnedEvent(providerId: string, id: string) {
	const [owned] = await db.select({ id: eventTable.id }).from(eventTable).innerJoin(eventOrganizerTable, eq(eventOrganizerTable.eventId, eventTable.id)).where(and(eq(eventTable.id, id), eq(eventOrganizerTable.serviceProviderId, providerId)));
	if (!owned) throw new Error("Event not found.");
}

export async function listEvents(headers: Headers, serviceSlug: string): Promise<EventRecord[]> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	return db.select(eventSelection).from(eventTable).innerJoin(eventOrganizerTable, eq(eventOrganizerTable.eventId, eventTable.id)).where(eq(eventOrganizerTable.serviceProviderId, providerId)).orderBy(asc(eventTable.startsAt));
}

export async function createEvent(headers: Headers, serviceSlug: string, input: EventInput): Promise<EventRecord> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const normalized = normalizeEventInput(input);
	return db.transaction(async (tx) => {
		const [created] = await tx.insert(eventTable).values({ ...normalized, slug: `${slugify(normalized.title)}-${Date.now()}` }).returning(eventSelection);
		if (!created) throw new Error("Unable to create event.");
		await tx.insert(eventOrganizerTable).values({ eventId: created.id, serviceProviderId: providerId, role: "lead-organizer", isPubliclyListed: true });
		return created;
	});
}

export async function updateEvent(headers: Headers, serviceSlug: string, id: string, input: EventInput): Promise<EventRecord> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	await getOwnedEvent(providerId, id);
	const [updated] = await db.update(eventTable).set(normalizeEventInput(input)).where(eq(eventTable.id, id)).returning(eventSelection);
	if (!updated) throw new Error("Event not found.");
	return updated;
}

export async function deleteEvent(headers: Headers, serviceSlug: string, id: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	await getOwnedEvent(providerId, id);
	await db.delete(eventTable).where(eq(eventTable.id, id));
}
