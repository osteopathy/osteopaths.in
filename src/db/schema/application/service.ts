import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { serviceTable } from "../service";
import { applicationTable } from "./index";

/**
 * Application-Service relationship - many-to-many.
 * Applications can be relevant to/posted under multiple services.
 * 
 * Example: A "Manual Therapy Instructor" position could be tagged under
 * both Osteopathy and Physiotherapy services.
 */
export const applicationServiceTable = createTable("application_service", {
	id,
	applicationId: text("application_id")
		.notNull()
		.references(() => applicationTable.id, { onDelete: "cascade" }),
	serviceId: text("service_id")
		.notNull()
		.references(() => serviceTable.id, { onDelete: "cascade" }),
	/** Is this the primary service for this application? (for categorization) */
	isPrimary: integer("is_primary", { mode: "boolean" }).notNull().default(false),
	/** Display order when application appears in service listings */
	displayOrder: integer("display_order").notNull().default(0),
	...timestamps
});

export type ApplicationService = InferSelectModel<typeof applicationServiceTable>;

export const applicationServiceRelation = relations(applicationServiceTable, ({ one }) => ({
	application: one(applicationTable, {
		fields: [applicationServiceTable.applicationId],
		references: [applicationTable.id]
	}),
	service: one(serviceTable, {
		fields: [applicationServiceTable.serviceId],
		references: [serviceTable.id]
	})
}));
