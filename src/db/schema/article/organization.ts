import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { organizationTable } from "../organization";
import { articleTable } from "./index";

/**
 * Article-Organization relationship - many-to-many.
 * Organizations (clinics, practices, groups) can publish/sponsor articles.
 * 
 * Example: "Downtown Wellness Clinic" organization publishes research articles
 * created by their member providers across multiple services (osteopathy, yoga, etc.)
 */
export const articleOrganizationTable = createTable("article_organization", {
	id,
	articleId: text("article_id")
		.notNull()
		.references(() => articleTable.id, { onDelete: "cascade" }),
	organizationId: text("organization_id")
		.notNull()
		.references(() => organizationTable.id, { onDelete: "cascade" }),
	/** Role/relationship type (e.g., "Publisher", "Sponsor", "Collaborator") */
	role: text("role").notNull().default("Publisher"),
	/** Display order when article appears in organization listings */
	displayOrder: integer("display_order").notNull().default(0),
	...timestamps
});

export type ArticleOrganization = InferSelectModel<typeof articleOrganizationTable>;

export const articleOrganizationRelation = relations(articleOrganizationTable, ({ one }) => ({
	article: one(articleTable, {
		fields: [articleOrganizationTable.articleId],
		references: [articleTable.id]
	}),
	organization: one(organizationTable, {
		fields: [articleOrganizationTable.organizationId],
		references: [organizationTable.id]
	})
}));
