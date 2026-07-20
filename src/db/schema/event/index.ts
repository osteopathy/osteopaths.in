import { integer, real, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { eventOrganizerTable } from "./organizer";
import { eventRegistrationTable } from "./registration";
import { eventSessionTable } from "./session";
import { eventServiceTable } from "./service";

/**
 * A generic event that can span multiple services — workshops, webinars,
 * seminars, group sessions, certification courses, conferences, etc. Events
 * can span multiple days/sessions and be organized by providers from one or
 * many services.
 *
 * Unlike service-specific events, these are cross-service collaborative events
 * where participants from different verticals (osteopathy, physiotherapy, etc.)
 * can join together.
 *
 * Examples:
 * - "Healthcare Professionals Summit" (open to all services)
 * - "Introduction to Manual Therapy" (osteopaths + physiotherapists)
 * - "Wellness Industry Conference" (cross-service networking)
 */
export const eventTable = createTable("event", {
	id,

	// Basic information
	title: text("title").notNull(),
	/** URL-friendly slug for the event, globally unique. */
	slug: text("slug").notNull().unique(),
	description: text("description").notNull(),
	/** Detailed event agenda, syllabus, or full description (Markdown supported). */
	fullDescription: text("full_description"),

	// Event type and format
	/** Type of event: workshop, seminar, webinar, certification, group-session, meetup, conference */
	eventType: text("event_type", {
		enum: ["workshop", "seminar", "webinar", "certification", "group-session", "meetup", "conference", "other"]
	}).notNull(),
	/** Format: in-person, virtual, or hybrid */
	format: text("format", { enum: ["in-person", "virtual", "hybrid"] })
		.notNull()
		.default("in-person"),

	// Scheduling
	/** Main start date and time (ISO 8601 format) */
	startsAt: integer("starts_at", { mode: "timestamp_ms" }).notNull(),
	/** Main end date and time (ISO 8601 format) */
	endsAt: integer("ends_at", { mode: "timestamp_ms" }).notNull(),
	/** IANA timezone for the event (e.g. "Asia/Kolkata", "America/New_York") */
	timezone: text("timezone").notNull().default("Asia/Kolkata"),
	/** If event repeats, store recurrence rule (e.g. "RRULE:FREQ=MONTHLY;INTERVAL=1") */
	recurrenceRule: text("recurrence_rule"),
	/** For multi-session events, whether sessions are stored in eventSessionTable */
	hasMultipleSessions: integer("has_multiple_sessions", { mode: "boolean" })
		.notNull()
		.default(false),

	// Location
	/** Physical venue name (for in-person/hybrid events) */
	venueName: text("venue_name"),
	/** Street address */
	venueStreet: text("venue_street"),
	/** City */
	venueCity: text("venue_city"),
	/** State/Province */
	venueState: text("venue_state"),
	/** Postal/ZIP code */
	venuePostalCode: text("venue_postal_code"),
	/** Country */
	venueCountry: text("venue_country").default("India"),
	/** Google Maps link for directions */
	venueMapLink: text("venue_map_link"),
	/** Virtual meeting link (for virtual/hybrid events) */
	virtualMeetingLink: text("virtual_meeting_link"),
	/** Platform used for virtual events (Zoom, Google Meet, Teams, etc.) */
	virtualPlatform: text("virtual_platform"),

	// Registration and capacity
	/** Maximum number of attendees (null = unlimited) */
	maxCapacity: integer("max_capacity"),
	/** Current number of registered attendees (denormalized for quick checks) */
	currentRegistrations: integer("current_registrations").notNull().default(0),
	/** Whether registration is currently open */
	registrationOpen: integer("registration_open", { mode: "boolean" })
		.notNull()
		.default(true),
	/** Registration deadline (ISO 8601 timestamp) */
	registrationDeadline: integer("registration_deadline", { mode: "timestamp_ms" }),
	/** Whether registration requires manual approval by organizers */
	requiresApproval: integer("requires_approval", { mode: "boolean" })
		.notNull()
		.default(false),

	// Pricing
	/** Whether the event is free or paid */
	isFree: integer("is_free", { mode: "boolean" }).notNull().default(true),
	/** Price for the event (if paid) */
	price: real("price"),
	/** Currency code (ISO 4217, e.g. "INR", "USD") */
	currency: text("currency").default("INR"),
	/** Early bird discount price */
	earlyBirdPrice: real("early_bird_price"),
	/** Early bird deadline */
	earlyBirdDeadline: integer("early_bird_deadline", { mode: "timestamp_ms" }),

	// Content and media
	/** Featured image URL or path */
	imageUrl: text("image_url"),
	/** Tags for categorization and filtering (JSON array of strings) */
	tags: text("tags", { mode: "json" }).$type<string[]>(),
	/** Target audience level: beginner, intermediate, advanced, all */
	targetAudience: text("target_audience", {
		enum: ["beginner", "intermediate", "advanced", "all"]
	}).default("all"),
	/** Prerequisites or requirements to attend */
	prerequisites: text("prerequisites"),
	/** What attendees will gain/learn (JSON array of strings) */
	learningOutcomes: text("learning_outcomes", { mode: "json" }).$type<string[]>(),

	// Status and visibility
	/** Event status: draft, published, cancelled, completed, postponed */
	status: text("status", {
		enum: ["draft", "published", "cancelled", "completed", "postponed"]
	})
		.notNull()
		.default("draft"),
	/** Whether event is visible to the public (vs. private/invite-only) */
	isPublic: integer("is_public", { mode: "boolean" }).notNull().default(true),
	/** Optional cancellation/postponement reason */
	cancellationReason: text("cancellation_reason"),

	// Additional settings
	/** Whether to send email reminders to registrants */
	sendReminders: integer("send_reminders", { mode: "boolean" })
		.notNull()
		.default(true),
	/** Hours before event to send reminder (e.g. 24, 48) */
	reminderHoursBefore: integer("reminder_hours_before").default(24),
	/** Whether certificates will be issued upon completion */
	issuesCertificate: integer("issues_certificate", { mode: "boolean" })
		.notNull()
		.default(false),
	/** Whether attendees can bring guests */
	allowGuests: integer("allow_guests", { mode: "boolean" }).notNull().default(false),
	/** Maximum guests per registration */
	maxGuestsPerRegistration: integer("max_guests_per_registration").default(0),
	/** Custom registration form fields (JSON) */
	customRegistrationFields: text("custom_registration_fields", { mode: "json" }).$type<
		Record<string, unknown>
	>(),

	// External links
	/** External registration/ticketing link (if using third-party platform) */
	externalRegistrationLink: text("external_registration_link"),
	/** Event website or landing page */
	websiteUrl: text("website_url"),

	...timestamps
});

export type Event = InferSelectModel<typeof eventTable>;

export const eventRelation = relations(eventTable, ({ many }) => ({
	services: many(eventServiceTable),
	organizers: many(eventOrganizerTable),
	registrations: many(eventRegistrationTable),
	sessions: many(eventSessionTable)
}));
