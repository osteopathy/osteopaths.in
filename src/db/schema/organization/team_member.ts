import { index, integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id } from "../../utils";
import { organizationTeamTable } from "./team";
import { userTable } from "../user";
import { relations, type InferSelectModel } from "drizzle-orm";

/** A user's membership in a team (separate from their organization-level
 * membership — a team member must already be an org member). */
export const organizationTeamMemberTable = createTable(
	"organization_team_member",
	{
		id,
		teamId: text("team_id")
			.notNull()
			.references(() => organizationTeamTable.id, { onDelete: "cascade" }),
		userId: text("user_id")
			.notNull()
			.references(() => userTable.id, { onDelete: "cascade" }),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
	},
	(table) => [
		index("organization_team_member_teamId_idx").on(table.teamId),
		index("organization_team_member_userId_idx").on(table.userId)
	]
);

export type OrganizationTeamMember = InferSelectModel<typeof organizationTeamMemberTable>;

export const organizationTeamMemberRelation = relations(organizationTeamMemberTable, ({ one }) => ({
	team: one(organizationTeamTable, {
		fields: [organizationTeamMemberTable.teamId],
		references: [organizationTeamTable.id]
	}),
	user: one(userTable, {
		fields: [organizationTeamMemberTable.userId],
		references: [userTable.id]
	})
}));
