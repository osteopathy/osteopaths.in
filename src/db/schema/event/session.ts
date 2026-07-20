import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { eventTable } from ".";
import { relations, type InferSelectModel } from "drizzle-orm";

/**
 * Individual sessions within a multi-day or multi-session event. For example,
 * a 3-day workshop might have morning and afternoon sessions each day, or a
 * certification course might have weekly sessions over several months.
 *
 * Each session has its own start/end time, location override (if different
 * from main event), and optional session-specific details.
 */
export const eventSessionTable = createTable("event_session", {
	id,
	eventId: text("event_id")
		.notNull()
		.references(() => eventTable.id, { onDelete: "cascade" }),

	// Session details
	/** Session title (e.g. "Day 1: Introduction", "Module 2: Advanced Techniques") */
	title: text("title").notNull(),
	/** Optional session description or agenda */
	description: text("description"),
	/** Session number/order within the event */
	sessionNumber: integer("session_number").notNull(),

	// Scheduling
	/** Session start time (ISO 8601 timestamp) */
	startsAt: integer("starts_at", { mode: "timestamp_ms" }).notNull(),
	/** Session end time (ISO 8601 timestamp) */
	endsAt: integer("ends_at", { mode: "timestamp_ms" }).notNull(),

	// Location overrides (if different from main event)
	/** Override venue name for this session */
	venueName: text("venue_name"),
	/** Override street address */
	venueStreet: text("venue_street"),
	/** Override city */
	venueCity: text("venue_city"),
	/** Override state */
	venueState: text("venue_state"),
	/** Override postal code */
	venuePostalCode: text("venue_postal_code"),
	/** Override country */
	venueCountry: text("venue_country"),
	/** Override virtual meeting link */
	virtualMeetingLink: text("virtual_meeting_link"),

	// Session-specific settings
	/** Whether this session is optional (vs. required for event completion) */
	isOptional: integer("is_optional", { mode: "boolean" }).notNull().default(false),
	/** Whether this session is cancelled while others proceed */
	isCancelled: integer("is_cancelled", { mode: "boolean" }).notNull().default(false),
	/** Cancellation reason */
	cancellationReason: text("cancellation_reason"),
	/** Session materials/resources (PDF links, slides, etc.) */
	materials: text("materials", { mode: "json" }).$type<string[]>(),

	...timestamps
});

export type EventSession = InferSelectModel<typeof eventSessionTable>;

export const eventSessionRelation = relations(eventSessionTable, ({ one }) => ({
	event: one(eventTable, {
		fields: [eventSessionTable.eventId],
		references: [eventTable.id]
	})
}));
