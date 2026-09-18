import { relations, type InferSelectModel } from "drizzle-orm";
import { index, integer, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { userTable } from "../user";
import { serviceTable } from "./index";
import { createTable, id, timestamps } from "../../utils";

/**
 * Membership in a Service's community room — one shared, N-participant
 * group conversation per Service (see `.plan/maps/multi-service-platform/
 * tickets/04-service-community-room.md`).
 *
 * - active: a normal member; can read and post.
 * - left: voluntarily left the room. Leaves their provider profile and
 *   bookings untouched — this only affects room membership. Can rejoin
 *   freely (flips back to "active").
 * - muted: admin-imposed; can still read the room but cannot post. Can only
 *   be reinstated by an admin.
 * - removed: admin-imposed full removal, functionally the same end state as
 *   "left" but distinguished by the audit trail recording an admin as the
 *   actor. Can only be reinstated by an admin.
 *
 * Rows are created the instant a `serviceProviderTable` row is created (see
 * `createServiceProviderProfile` in `src/features/osteopathy/
 * onboarding.server.ts`) — membership always starts "active" and is never
 * itself the source of truth for whether someone is a provider. A provider
 * holding profiles in two Services gets two independent membership rows,
 * one per Service — never a combined feed.
 */
export const serviceCommunityMembershipStatuses = ["active", "left", "muted", "removed"] as const;
export type ServiceCommunityMembershipStatus = (typeof serviceCommunityMembershipStatuses)[number];

export const serviceCommunityMembershipTable = createTable(
	"service_community_membership",
	{
		id,
		serviceId: text("service_id").notNull().references(() => serviceTable.id, { onDelete: "cascade" }),
		userId: text("user_id").notNull().references(() => userTable.id, { onDelete: "cascade" }),
		status: text("status", { enum: serviceCommunityMembershipStatuses }).notNull().default("active"),
		...timestamps,
	},
	(table) => [
		uniqueIndex("service_community_membership_identity_idx").on(table.serviceId, table.userId),
		index("service_community_membership_service_idx").on(table.serviceId, table.status),
		index("service_community_membership_user_idx").on(table.userId),
	],
);

/**
 * A message in a Service's community room. Shaped like
 * `conversationMessageTable` (src/db/schema/inbox.ts) but keyed by
 * `serviceId` instead of a 2-party `conversationId` — that table stays
 * untouched, this is a deliberately separate construct (see the ticket 04
 * grounding notes).
 *
 * No editing in v1 (same deferral as the 1:1 inbox). Admin-moderated
 * removal is in scope and is a soft delete (`removedAt`/`removedBy`) so the
 * row — and its place in the room's history/ordering — survives for the
 * audit trail; removed messages are excluded from what clients render.
 */
export const serviceCommunityMessageTable = createTable(
	"service_community_message",
	{
		id,
		serviceId: text("service_id").notNull().references(() => serviceTable.id, { onDelete: "cascade" }),
		senderId: text("sender_id").notNull().references(() => userTable.id, { onDelete: "cascade" }),
		body: text("body").notNull(),
		clientMessageId: text("client_message_id"),
		removedAt: integer("removed_at", { mode: "timestamp_ms" }),
		removedBy: text("removed_by"),
		...timestamps,
	},
	(table) => [
		index("service_community_message_service_idx").on(table.serviceId, table.createdAt),
		uniqueIndex("service_community_message_client_id_idx").on(table.serviceId, table.senderId, table.clientMessageId),
	],
);

export type ServiceCommunityMembership = InferSelectModel<typeof serviceCommunityMembershipTable>;
export type ServiceCommunityMessage = InferSelectModel<typeof serviceCommunityMessageTable>;

export const serviceCommunityMembershipRelations = relations(serviceCommunityMembershipTable, ({ one }) => ({
	service: one(serviceTable, { fields: [serviceCommunityMembershipTable.serviceId], references: [serviceTable.id] }),
	user: one(userTable, { fields: [serviceCommunityMembershipTable.userId], references: [userTable.id] }),
}));

export const serviceCommunityMessageRelations = relations(serviceCommunityMessageTable, ({ one }) => ({
	service: one(serviceTable, { fields: [serviceCommunityMessageTable.serviceId], references: [serviceTable.id] }),
	sender: one(userTable, { fields: [serviceCommunityMessageTable.senderId], references: [userTable.id] }),
}));
