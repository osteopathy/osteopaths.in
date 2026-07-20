import { index, integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id } from "../../utils";
import { organizationTable } from ".";
import { organizationTeamMemberTable } from "./team_member";
import { relations, type InferSelectModel } from "drizzle-orm";

/** A sub-group within one organization — e.g. a specific clinic team, which
 * may mix providers from different `service` verticals (each already a
 * member of their own vertical's organization independently). */
export const organizationTeamTable = createTable(
	"organization_team",
	{
		id,
		name: text("name").notNull(),
		organizationId: text("organization_id")
			.notNull()
			.references(() => organizationTable.id, { onDelete: "cascade" }),
		createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
		updatedAt: integer("updated_at", { mode: "timestamp_ms" }).$onUpdate(
			() => new Date()
		)
	},
	(table) => [index("organization_team_organizationId_idx").on(table.organizationId)]
);

export type OrganizationTeam = InferSelectModel<typeof organizationTeamTable>;

export const organizationTeamRelation = relations(organizationTeamTable, ({ one, many }) => ({
	organization: one(organizationTable, {
		fields: [organizationTeamTable.organizationId],
		references: [organizationTable.id]
	}),
	teamMembers: many(organizationTeamMemberTable)
}));
