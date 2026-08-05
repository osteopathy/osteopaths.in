import { index, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from "../provider";
import { serviceProviderClientTable } from "./index";
import { userTable } from "../../user";

/**
 * Immutable provider-private record of a Client profile merge. The JSON
 * snapshots keep the operation auditable without exposing persistence fields
 * through the profile query.
 */
export const serviceProviderClientMergeTable = createTable(
	"service_provider_client_merge",
	{
		id,
		serviceProviderId: text("service_provider_id")
			.notNull()
			.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
		actorUserId: text("actor_user_id")
			.notNull()
			.references(() => userTable.id, { onDelete: "restrict" }),
		sourceClientId: text("source_client_id")
			.notNull()
			.references(() => serviceProviderClientTable.id, { onDelete: "restrict" }),
		targetClientId: text("target_client_id")
			.notNull()
			.references(() => serviceProviderClientTable.id, { onDelete: "restrict" }),
		idempotencyKey: text("idempotency_key").notNull(),
		sourceSnapshot: text("source_snapshot", { mode: "json" }).$type<Record<string, unknown>>().notNull(),
		targetSnapshot: text("target_snapshot", { mode: "json" }).$type<Record<string, unknown>>().notNull(),
		selectedDecisions: text("selected_decisions", { mode: "json" }).$type<Record<string, unknown>>().notNull(),
		reassignedAppointmentIds: text("reassigned_appointment_ids", { mode: "json" }).$type<string[]>().notNull(),
		resultingTargetSnapshot: text("resulting_target_snapshot", { mode: "json" }).$type<Record<string, unknown>>().notNull(),
		...timestamps,
	},
	(table) => [
		uniqueIndex("service_provider_client_merge_idempotency_unique").on(table.serviceProviderId, table.idempotencyKey),
		index("service_provider_client_merge_source_idx").on(table.sourceClientId),
		index("service_provider_client_merge_target_idx").on(table.targetClientId),
	],
);
