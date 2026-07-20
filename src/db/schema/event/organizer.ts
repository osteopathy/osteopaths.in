import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { eventTable } from ".";
import { serviceProviderTable } from "../service/provider";
import { relations, type InferSelectModel } from "drizzle-orm";

/**
 * Links events to their organizers (providers from any service). An event can
 * have multiple organizers from different services, and a provider can organize
 * multiple events. This allows truly collaborative cross-service events.
 *
 * Each organizer can have a specific role in the event (e.g. lead, speaker,
 * facilitator, coordinator).
 */
export const eventOrganizerTable = createTable("event_organizer", {
	id,
	eventId: text("event_id")
		.notNull()
		.references(() => eventTable.id, { onDelete: "cascade" }),
	/** Provider from any service who is helping organize this event */
	serviceProviderId: text("service_provider_id")
		.notNull()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),

	// Organizer details
	/** Role in the event: lead-organizer, co-organizer, speaker, facilitator, instructor, coordinator */
	role: text("role", {
		enum: ["lead-organizer", "co-organizer", "speaker", "facilitator", "instructor", "coordinator"]
	})
		.notNull()
		.default("co-organizer"),
	/** Optional bio or description specific to this event (e.g. "Topic expert on manual therapy") */
	eventBio: text("event_bio"),
	/** Display order for multiple organizers (lower numbers appear first) */
	displayOrder: integer("display_order").notNull().default(0),
	/** Whether this organizer should be publicly listed */
	isPubliclyListed: integer("is_publicly_listed", { mode: "boolean" })
		.notNull()
		.default(true),

	...timestamps
});

export type EventOrganizer = InferSelectModel<typeof eventOrganizerTable>;

export const eventOrganizerRelation = relations(eventOrganizerTable, ({ one }) => ({
	event: one(eventTable, {
		fields: [eventOrganizerTable.eventId],
		references: [eventTable.id]
	}),
	serviceProvider: one(serviceProviderTable, {
		fields: [eventOrganizerTable.serviceProviderId],
		references: [serviceProviderTable.id]
	})
}));
