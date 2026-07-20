import { index, integer, real, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { eventTable } from ".";
import { userTable } from "../user";
import { serviceProviderTable } from "../service/provider";
import { relations, type InferSelectModel } from "drizzle-orm";

/**
 * Tracks registrations/attendees for events. Any user can register for events,
 * regardless of which service(s) they're associated with. This enables true
 * cross-service participation.
 *
 * Optionally links to a serviceProvider if the registrant is a provider
 * (useful for professional networking events, CPD tracking, etc.).
 */
export const eventRegistrationTable = createTable(
	"event_registration",
	{
		id,
	eventId: text("event_id")
		.notNull()
		.references(() => eventTable.id, { onDelete: "cascade" }),
	userId: text("user_id")
		.notNull()
		.references(() => userTable.id, { onDelete: "cascade" }),
	/** Optional: If registrant is a provider, link to their profile for networking */
	serviceProviderId: text("service_provider_id").references(() => serviceProviderTable.id, {
		onDelete: "set null"
	}),

	// Registration details
	/** Registration status: pending, approved, rejected, waitlisted, cancelled */
	status: text("status", {
		enum: ["pending", "approved", "rejected", "waitlisted", "cancelled"]
	})
		.notNull()
		.default("pending"),
	/** Timestamp when user registered */
	registeredAt: integer("registered_at", { mode: "timestamp_ms" })
		.notNull()
		.$defaultFn(() => new Date()),

	// Contact information
	/** Registrant's name (in case different from user profile) */
	registrantName: text("registrant_name").notNull(),
	/** Registrant's email */
	registrantEmail: text("registrant_email").notNull(),
	/** Registrant's phone */
	registrantPhone: text("registrant_phone"),
	/** Registrant's profession/role (useful for cross-service events) */
	profession: text("profession"),
	/** Which service(s) the registrant is associated with (JSON array of service IDs) */
	associatedServices: text("associated_services", { mode: "json" }).$type<string[]>(),

	// Guest information
	/** Number of guests attending with this registration */
	numberOfGuests: integer("number_of_guests").notNull().default(0),
	/** Guest names/details (JSON array) */
	guestDetails: text("guest_details", { mode: "json" }).$type<
		Array<{ name: string; email?: string }>
	>(),

	// Payment (for paid events)
	/** Amount paid */
	amountPaid: real("amount_paid"),
	/** Currency code */
	currency: text("currency").default("INR"),
	/** Payment status: pending, completed, refunded, failed */
	paymentStatus: text("payment_status", {
		enum: ["pending", "completed", "refunded", "failed"]
	}).default("pending"),
	/** Payment transaction ID or reference */
	paymentTransactionId: text("payment_transaction_id"),
	/** Payment timestamp */
	paymentCompletedAt: integer("payment_completed_at", { mode: "timestamp_ms" }),

	// Attendance tracking
	/** Whether the registrant attended the event */
	attended: integer("attended", { mode: "boolean" }).default(false),
	/** Check-in timestamp */
	checkedInAt: integer("checked_in_at", { mode: "timestamp_ms" }),
	/** Check-out timestamp (if applicable) */
	checkedOutAt: integer("checked_out_at", { mode: "timestamp_ms" }),

	// Completion and certification
	/** Whether the registrant completed the event/course */
	completed: integer("completed", { mode: "boolean" }).default(false),
	/** Completion timestamp */
	completedAt: integer("completed_at", { mode: "timestamp_ms" }),
	/** Certificate ID or URL (if issued) */
	certificateId: text("certificate_id"),
	/** Certificate issued timestamp */
	certificateIssuedAt: integer("certificate_issued_at", { mode: "timestamp_ms" }),

	// Additional information
	/** Custom registration form responses (JSON) */
	customFieldResponses: text("custom_field_responses", { mode: "json" }).$type<
		Record<string, unknown>
	>(),
	/** Special requirements or notes (dietary, accessibility, etc.) */
	specialRequirements: text("special_requirements"),
	/** Internal notes from organizers */
	organizerNotes: text("organizer_notes"),
	/** Cancellation reason (if status is cancelled) */
	cancellationReason: text("cancellation_reason"),
	/** Rejection reason (if status is rejected) */
	rejectionReason: text("rejection_reason"),

		...timestamps
	},
	(table) => [
		index("event_registration_event_id_idx").on(table.eventId),
		index("event_registration_user_id_idx").on(table.userId),
		index("event_registration_event_user_idx").on(table.eventId, table.userId),
		index("event_registration_provider_id_idx").on(table.serviceProviderId)
	]
);

export type EventRegistration = InferSelectModel<typeof eventRegistrationTable>;

export const eventRegistrationRelation = relations(eventRegistrationTable, ({ one }) => ({
	event: one(eventTable, {
		fields: [eventRegistrationTable.eventId],
		references: [eventTable.id]
	}),
	user: one(userTable, {
		fields: [eventRegistrationTable.userId],
		references: [userTable.id]
	}),
	serviceProvider: one(serviceProviderTable, {
		fields: [eventRegistrationTable.serviceProviderId],
		references: [serviceProviderTable.id]
	})
}));
