import { sql } from "drizzle-orm";
import { index, integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id } from "../../utils";
import type { InferSelectModel } from "drizzle-orm";

/** Every mutating Service admin action gets one row here. */
export const serviceAuditActions = [
	"create",
	"update",
	"activate",
	"retire",
	"deactivate",
	"reactivate",
	"delete",
	// Service community room moderation (ticket 04) — `targetUserId` carries
	// the affected provider's userId and, for message removal,
	// `targetMessageId` carries the removed `service_community_message` id.
	"community_message_removed",
	"community_member_muted",
	"community_member_removed",
	"community_member_reinstated",
] as const;
export type ServiceAuditAction = (typeof serviceAuditActions)[number];

/**
 * A small, purpose-built audit trail for Service admin mutations only — not
 * the general-purpose outbox/idempotency/retention system sketched for the
 * wider platform-admin-console. One row is written per create/edit/activate/
 * retire/deactivate/delete action, in the same transaction as the mutation
 * it records.
 *
 * Deliberately NOT foreign-keyed to `serviceTable` or `userTable`: a
 * hard-deleted Service's audit trail (including the row recording the
 * delete itself) must survive the delete, and an actor's audit history must
 * survive their account being removed later.
 */
export const serviceAuditLogTable = createTable(
	"service_audit_log",
	{
		id,
		actorUserId: text("actor_user_id").notNull(),
		serviceId: text("service_id").notNull(),
		action: text("action", { enum: serviceAuditActions }).notNull(),
		/** Required by callers for high-impact actions (retire/deactivate/delete); optional otherwise. */
		reason: text("reason"),
		beforeStatus: text("before_status"),
		afterStatus: text("after_status"),
		/** Community moderation only: the affected provider's userId. Not
		 * foreign-keyed, for the same reason as the rest of this table — the
		 * audit trail must survive the target User's account being removed. */
		targetUserId: text("target_user_id"),
		/** Community moderation only: the `service_community_message.id`
		 * removed by this action, when the action is a message removal. */
		targetMessageId: text("target_message_id"),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
			.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
			.notNull()
	},
	(table) => [
		index("service_audit_log_service_id_idx").on(table.serviceId),
		index("service_audit_log_actor_user_id_idx").on(table.actorUserId)
	]
);

export type ServiceAuditLog = InferSelectModel<typeof serviceAuditLogTable>;
