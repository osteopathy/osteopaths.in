import { text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { serviceProviderTable } from "./provider";
import { serviceStatDefinitionTable } from "./stat_definition";
import { serviceSpecializationTable } from "./specialization";
import { userApplicationTable } from "../user/application";
import { organizationTable } from "../organization";
import { articleServiceTable } from "../article/service";

export const serviceTable = createTable("service", {
	id,
	name: text("name").notNull(),
	/** URL segment identifying this vertical, e.g. "osteopathy". */
	slug: text("slug").notNull().unique(),
	description: text("description").notNull(),
	/** This vertical's own (hidden, never user-facing) organization — used
	 * purely to scope admin/verification permissions per vertical via the
	 * better-auth `organization` plugin's member roles. A real, visible
	 * clinic/cohort is a wholly separate `organizationTable` row a provider
	 * additionally joins — never nested under this one. */
	organizationId: text("organization_id").references(() => organizationTable.id, {
		onDelete: "no action"
	}),
	...timestamps
});

export type Service = InferSelectModel<typeof serviceTable>;

export const serviceRelation = relations(serviceTable, ({ one, many }) => ({
	organization: one(organizationTable, {
		fields: [serviceTable.organizationId],
		references: [organizationTable.id]
	}),
	providers: many(serviceProviderTable),
	statDefinitions: many(serviceStatDefinitionTable),
	specializations: many(serviceSpecializationTable),
	applications: many(userApplicationTable),
	articles: many(articleServiceTable)
}));
