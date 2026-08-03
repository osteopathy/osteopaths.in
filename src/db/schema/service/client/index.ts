import { index, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from "../provider";
import { userTable } from "../../user";
import { relations, type InferSelectModel } from "drizzle-orm";
import { serviceProviderClientReviewTable } from "./review";
import { serviceProviderAppointmentTable } from "../provider/appointment";

/**
 * A provider-private client profile. A client belongs to exactly one provider
 * for now, even if the same person appears under multiple providers.
 */
export const serviceProviderClientTable = createTable(
	"service_provider_client",
	{
		id,
		serviceProviderId: text("service_provider_id")
			.notNull()
			.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
		linkedUserId: text("linked_user_id").references(() => userTable.id, {
			onDelete: "set null"
		}),
		name: text("name").notNull(),
		email: text("email"),
		phone: text("phone"),
		normalizedPhone: text("normalized_phone"),
		status: text("status", { enum: ["active", "archived", "blocked"] })
			.notNull()
			.default("active"),
		internalNotes: text("internal_notes"),
		metadata: text("metadata", { mode: "json" }).$type<Record<string, unknown>>(),
		...timestamps
	},
	(table) => [
		index("service_provider_client_provider_idx").on(table.serviceProviderId),
		index("service_provider_client_linked_user_idx").on(table.linkedUserId),
		index("service_provider_client_email_idx").on(table.email),
		index("service_provider_client_phone_idx").on(table.phone),
		uniqueIndex("service_provider_client_provider_phone_unique").on(
			table.serviceProviderId,
			table.normalizedPhone,
		)
	]
);

export type ServiceProviderClient = InferSelectModel<typeof serviceProviderClientTable>;

export const serviceProviderClientRelation = relations(serviceProviderClientTable, ({ one, many }) => ({
	serviceProvider: one(serviceProviderTable, {
		fields: [serviceProviderClientTable.serviceProviderId],
		references: [serviceProviderTable.id]
	}),
	linkedUser: one(userTable, {
		fields: [serviceProviderClientTable.linkedUserId],
		references: [userTable.id]
	}),
	appointments: many(serviceProviderAppointmentTable),
	reviews: many(serviceProviderClientReviewTable)
}));
