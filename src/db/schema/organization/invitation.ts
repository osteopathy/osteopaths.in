import { index, integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { organizationTable } from ".";
import { userTable } from "../user";
import { relations, type InferSelectModel } from "drizzle-orm";

/** A pending invite to join an organization by email. `status` is one of
 * "pending" | "accepted" | "rejected" | "canceled" (plugin-enforced, not a
 * DB CHECK). `teamId` is intentionally a plain column, not an FK — matches
 * better-auth's generated schema exactly. */
export const organizationInvitationTable = createTable(
	"organization_invitation",
	{
		id,
		organizationId: text("organization_id")
			.notNull()
			.references(() => organizationTable.id, { onDelete: "cascade" }),
		email: text("email").notNull(),
		role: text("role"),
		teamId: text("team_id"),
		status: text("status").notNull().default("pending"),
		expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
		createdAt: timestamps.createdAt,
		inviterId: text("inviter_id")
			.notNull()
			.references(() => userTable.id, { onDelete: "cascade" })
	},
	(table) => [
		index("organization_invitation_organizationId_idx").on(table.organizationId),
		index("organization_invitation_email_idx").on(table.email)
	]
);

export type OrganizationInvitation = InferSelectModel<typeof organizationInvitationTable>;

export const organizationInvitationRelation = relations(organizationInvitationTable, ({ one }) => ({
	organization: one(organizationTable, {
		fields: [organizationInvitationTable.organizationId],
		references: [organizationTable.id]
	}),
	inviter: one(userTable, {
		fields: [organizationInvitationTable.inviterId],
		references: [userTable.id]
	})
}));
