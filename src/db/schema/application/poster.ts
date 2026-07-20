import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { applicationTable } from "./index";
import { serviceProviderTable } from "../service/provider";
import { relations, type InferSelectModel } from "drizzle-orm";

/**
 * Links applications to their posters/recruiters (providers or HR from any service).
 * An application can have multiple recruiters/hiring managers from different services,
 * and a provider can post/manage multiple applications.
 *
 * Each poster can have a specific role in the hiring process (e.g. hiring manager,
 * recruiter, HR contact, department head).
 */
export const applicationPosterTable = createTable("application_poster", {
	id,
	applicationId: text("application_id")
		.notNull()
		.references(() => applicationTable.id, { onDelete: "cascade" }),
	/** Provider from any service who is posting/managing this application */
	serviceProviderId: text("service_provider_id")
		.notNull()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),

	// Poster/recruiter details
	/** Role in hiring: hiring-manager, recruiter, hr-contact, department-head, interviewer */
	role: text("role", {
		enum: ["hiring-manager", "recruiter", "hr-contact", "department-head", "interviewer", "contact"]
	})
		.notNull()
		.default("contact"),
	/** Optional note about this poster's role (e.g. "Primary contact for technical questions") */
	roleDescription: text("role_description"),
	/** Display order for multiple posters (lower numbers appear first) */
	displayOrder: integer("display_order").notNull().default(0),
	/** Whether this poster should be publicly listed as a contact */
	isPubliclyListed: integer("is_publicly_listed", { mode: "boolean" })
		.notNull()
		.default(true),
	/** Contact email for this specific application (may differ from provider's main email) */
	contactEmail: text("contact_email"),
	/** Contact phone for this specific application */
	contactPhone: text("contact_phone"),

	...timestamps
});

export type ApplicationPoster = InferSelectModel<typeof applicationPosterTable>;

export const applicationPosterRelation = relations(applicationPosterTable, ({ one }) => ({
	application: one(applicationTable, {
		fields: [applicationPosterTable.applicationId],
		references: [applicationTable.id]
	}),
	serviceProvider: one(serviceProviderTable, {
		fields: [applicationPosterTable.serviceProviderId],
		references: [serviceProviderTable.id]
	})
}));
