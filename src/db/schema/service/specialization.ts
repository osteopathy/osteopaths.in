import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { serviceTable } from ".";
import { serviceProviderSpecializationTable } from "./provider/specialization";
import { relations, type InferSelectModel } from "drizzle-orm";

/**
 * A specialization predefined per vertical — e.g. Osteopathy defines "Cranial
 * Sacral Therapy" / "Sports Injuries" / "Pediatric Osteopathy"; Photography
 * defines "Wedding Photography" / "Portrait Photography". Providers within
 * that service then claim zero or more of these (see
 * `serviceProviderSpecializationTable`) instead of typing free text, so the
 * same specialization is never spelled two different ways across profiles.
 */
export const serviceSpecializationTable = createTable("service_specialization", {
	id,
	serviceId: text("service_id")
		.notNull()
		.references(() => serviceTable.id, { onDelete: "cascade" }),
	/** Stable slug, e.g. "cranial_sacral_therapy". */
	key: text("key").notNull(),
	/** Display label, e.g. "Cranial Sacral Therapy". */
	label: text("label").notNull(),
	/** What this specialization involves, shown to patients unfamiliar with the term. */
	description: text("description"),
	sortOrder: integer("sort_order").notNull().default(0),
	...timestamps
});

export type ServiceSpecialization = InferSelectModel<typeof serviceSpecializationTable>;

export const serviceSpecializationRelation = relations(serviceSpecializationTable, ({ one, many }) => ({
	service: one(serviceTable, {
		fields: [serviceSpecializationTable.serviceId],
		references: [serviceTable.id]
	}),
	providerLinks: many(serviceProviderSpecializationTable)
}));
