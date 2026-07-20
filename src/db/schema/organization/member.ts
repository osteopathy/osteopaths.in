import { index, integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id } from "../../utils";
import { organizationTable } from ".";
import { userTable } from "../user";
import { relations, type InferSelectModel } from "drizzle-orm";

/** A user's membership in an organization, with a role (default roles:
 * "owner" | "admin" | "member", plugin-enforced rather than a DB CHECK —
 * matches better-auth's generated schema, which keeps `role` a plain string
 * so custom/multiple comma-separated roles stay possible). */
export const organizationMemberTable = createTable(
	"organization_member",
	{
		id,
		organizationId: text("organization_id")
			.notNull()
			.references(() => organizationTable.id, { onDelete: "cascade" }),
		userId: text("user_id")
			.notNull()
			.references(() => userTable.id, { onDelete: "cascade" }),
		role: text("role").notNull().default("member"),
		createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull()
	},
	(table) => [
		index("organization_member_organizationId_idx").on(table.organizationId),
		index("organization_member_userId_idx").on(table.userId)
	]
);

export type OrganizationMember = InferSelectModel<typeof organizationMemberTable>;

export const organizationMemberRelation = relations(organizationMemberTable, ({ one }) => ({
	organization: one(organizationTable, {
		fields: [organizationMemberTable.organizationId],
		references: [organizationTable.id]
	}),
	user: one(userTable, {
		fields: [organizationMemberTable.userId],
		references: [userTable.id]
	})
}));
