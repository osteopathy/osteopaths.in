import { relations, sql, type InferInsertModel, type InferSelectModel } from "drizzle-orm";
import { index, integer, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from ".";
import { serviceProviderOfferingTable } from "./offering";

/** A reusable, provider-managed venue where appointments may take place. */
export const serviceProviderPracticeLocationTable = createTable(
	"service_provider_practice_location",
	{
		id,
		serviceProviderId: text("service_provider_id")
			.notNull()
			.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		street: text("street").notNull(),
		city: text("city").notNull(),
		state: text("state").notNull(),
		postalCode: text("postal_code"),
		country: text("country").notNull().default("India"),
		supportPhone: text("support_phone"),
		googleMapLink: text("google_map_link"),
		isPrimary: integer("is_primary", { mode: "boolean" }).notNull().default(false),
		isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
		...timestamps
	},
	(table) => [
		index("service_provider_practice_location_provider_idx").on(table.serviceProviderId),
		uniqueIndex("service_provider_practice_location_one_primary_unique")
			.on(table.serviceProviderId)
			.where(sql`${table.isPrimary} = true`)
	]
);

export type ServiceProviderPracticeLocation = InferSelectModel<
	typeof serviceProviderPracticeLocationTable
>;
export type InsertServiceProviderPracticeLocation = InferInsertModel<
	typeof serviceProviderPracticeLocationTable
>;

/**
 * The explicit availability of a provider-wide Offering at a Practice
 * location. This deliberately contains no price, duration, or other override.
 */
export const serviceProviderLocationOfferingTable = createTable(
	"service_provider_location_offering",
	{
		id,
		locationId: text("location_id")
			.notNull()
			.references(() => serviceProviderPracticeLocationTable.id, { onDelete: "cascade" }),
		offeringId: text("offering_id")
			.notNull()
			.references(() => serviceProviderOfferingTable.id, { onDelete: "cascade" }),
		...timestamps
	},
	(table) => [
		uniqueIndex("service_provider_location_offering_location_offering_unique").on(
			table.locationId,
			table.offeringId
		),
		index("service_provider_location_offering_offering_idx").on(table.offeringId)
	]
);

export type ServiceProviderLocationOffering = InferSelectModel<
	typeof serviceProviderLocationOfferingTable
>;
export type InsertServiceProviderLocationOffering = InferInsertModel<
	typeof serviceProviderLocationOfferingTable
>;

export const serviceProviderPracticeLocationRelation = relations(
	serviceProviderPracticeLocationTable,
	({ one, many }) => ({
		serviceProvider: one(serviceProviderTable, {
			fields: [serviceProviderPracticeLocationTable.serviceProviderId],
			references: [serviceProviderTable.id]
		}),
		offeringAvailability: many(serviceProviderLocationOfferingTable)
	})
);

export const serviceProviderLocationOfferingRelation = relations(
	serviceProviderLocationOfferingTable,
	({ one }) => ({
		location: one(serviceProviderPracticeLocationTable, {
			fields: [serviceProviderLocationOfferingTable.locationId],
			references: [serviceProviderPracticeLocationTable.id]
		}),
		offering: one(serviceProviderOfferingTable, {
			fields: [serviceProviderLocationOfferingTable.offeringId],
			references: [serviceProviderOfferingTable.id]
		})
	})
);
