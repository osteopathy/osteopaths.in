import { integer, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { eventTable } from ".";
import { serviceTable } from "../service";
import { relations, type InferSelectModel } from "drizzle-orm";

/**
 * Junction table linking events to the services they're associated with.
 * An event can be linked to multiple services (cross-service collaboration),
 * and a service can host/participate in multiple events.
 *
 * Examples:
 * - "Manual Therapy Workshop" → linked to both "osteopathy" and "physiotherapy"
 * - "Healthcare Summit" → linked to all healthcare-related services
 * - "Certification Course" → linked to specific qualifying services
 */
export const eventServiceTable = createTable(
	"event_service",
	{
		id,
		eventId: text("event_id")
			.notNull()
			.references(() => eventTable.id, { onDelete: "cascade" }),
		serviceId: text("service_id")
			.notNull()
			.references(() => serviceTable.id, { onDelete: "cascade" }),

		// Service-specific settings for this event
		/** Whether this service is the primary/lead service for the event */
		isPrimaryService: integer("is_primary_service", { mode: "boolean" })
			.notNull()
			.default(false),
		/** Display order when showing multiple services */
		displayOrder: integer("display_order").notNull().default(0),
		/** Custom description/context for why this service is included */
		serviceContext: text("service_context"),

		...timestamps
	},
	(table) => [
		// Ensure each service is linked to an event only once
		uniqueIndex("event_service_event_service_uidx").on(table.eventId, table.serviceId)
	]
);

export type EventService = InferSelectModel<typeof eventServiceTable>;

export const eventServiceRelation = relations(eventServiceTable, ({ one }) => ({
	event: one(eventTable, {
		fields: [eventServiceTable.eventId],
		references: [eventTable.id]
	}),
	service: one(serviceTable, {
		fields: [eventServiceTable.serviceId],
		references: [serviceTable.id]
	})
}));
