import { integer, real, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from ".";
import { serviceProviderLocationOfferingTable } from "./location";
import { relations, type InferSelectModel } from "drizzle-orm";

/** A specific consultation type a provider offers (e.g. "Initial Consultation"),
 * replacing the old free-text `duration` string with a real, computable minute count. */
export const serviceProviderOfferingTable = createTable("service_provider_offering", {
	id,
	serviceProviderId: text("service_provider_id")
		.notNull()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	name: text("name").notNull(),
	description: text("description"),
	durationMinutes: integer("duration_minutes").notNull(),
	price: real("price").notNull(),
	isPriceSharedByProvider: integer("is_price_shared_by_provider", { mode: "boolean" }).notNull().default(false),
	currency: text("currency").notNull(),
	paymentTiming: text("payment_timing", { enum: ["before_session", "after_session"] }),
	sortOrder: integer("sort_order").notNull().default(0),
	...timestamps
});

export type ServiceProviderOffering = InferSelectModel<typeof serviceProviderOfferingTable>;

export const serviceProviderOfferingRelation = relations(serviceProviderOfferingTable, ({ one, many }) => ({
	serviceProvider: one(serviceProviderTable, {
		fields: [serviceProviderOfferingTable.serviceProviderId],
		references: [serviceProviderTable.id]
	}),
	locationAvailability: many(serviceProviderLocationOfferingTable)
}));
