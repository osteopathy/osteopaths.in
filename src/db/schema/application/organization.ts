import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { organizationTable } from "../organization";
import { applicationTable } from "./index";

/**
 * Application-Organization relationship - many-to-many.
 * Organizations (clinics, practices, groups) can post job applications
 * for hiring across their organization.
 * 
 * Example: "Downtown Wellness Clinic" organization posts a "Receptionist"
 * position that serves their multiple service verticals (osteopathy, yoga, etc.)
 * Or "City Physiotherapy Center" posts an "Intern Physiotherapist" role.
 */
export const applicationOrganizationTable = createTable("application_organization", {
	id,
	applicationId: text("application_id")
		.notNull()
		.references(() => applicationTable.id, { onDelete: "cascade" }),
	organizationId: text("organization_id")
		.notNull()
		.references(() => organizationTable.id, { onDelete: "cascade" }),
	/** Is this the primary organization for this application? (for categorization) */
	isPrimary: integer("is_primary", { mode: "boolean" }).notNull().default(false),
	/** Display order when application appears in organization listings */
	displayOrder: integer("display_order").notNull().default(0),
	...timestamps
});

export type ApplicationOrganization = InferSelectModel<typeof applicationOrganizationTable>;

export const applicationOrganizationRelation = relations(applicationOrganizationTable, ({ one }) => ({
	application: one(applicationTable, {
		fields: [applicationOrganizationTable.applicationId],
		references: [applicationTable.id]
	}),
	organization: one(organizationTable, {
		fields: [applicationOrganizationTable.organizationId],
		references: [organizationTable.id]
	})
}));
