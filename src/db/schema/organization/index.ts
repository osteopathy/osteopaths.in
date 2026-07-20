import { integer, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { createTable, id } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { organizationMemberTable } from "./member";
import { organizationInvitationTable } from "./invitation";
import { organizationTeamTable } from "./team";
import { articleOrganizationTable } from "../article/organization";

/**
 * A group of providers organizing together — the better-auth `organization`
 * plugin's table, hand-authored to match its generated schema exactly (see
 * `src/lib/server/auth.ts`'s plugin config for the `schema.modelName`
 * mapping that makes better-auth read/write this table instead of its bare
 * "organization" default). `metadata` is a plain nullable string, not JSON
 * mode — the plugin stores/parses it as JSON text at the application layer.
 */
export const organizationTable = createTable(
	"organization",
	{
		id,
		name: text("name").notNull(),
		slug: text("slug").notNull().unique(),
		logo: text("logo"),
		createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
		metadata: text("metadata")
	},
	(table) => [uniqueIndex("organization_slug_uidx").on(table.slug)]
);

export type Organization = InferSelectModel<typeof organizationTable>;

export const organizationRelation = relations(organizationTable, ({ many }) => ({
	teams: many(organizationTeamTable),
	members: many(organizationMemberTable),
	invitations: many(organizationInvitationTable),
	articles: many(articleOrganizationTable)
}));
