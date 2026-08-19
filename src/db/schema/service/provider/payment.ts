import { integer, real, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from ".";
import { serviceProviderAppointmentTable } from "./appointment";
import { serviceProviderOfferingTable } from "./offering";

export const serviceProviderCouponTable = createTable("service_provider_coupon", {
	id,
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	code: text("code").notNull(),
	discountKind: text("discount_kind", { enum: ["fixed", "percentage"] }).notNull(),
	discountAmount: real("discount_amount").notNull(),
	expiresAt: integer("expires_at", { mode: "timestamp_ms" }),
	usageLimit: integer("usage_limit"),
	usageCount: integer("usage_count").notNull().default(0),
	isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
	...timestamps,
});

export const serviceProviderPaymentTable = createTable("service_provider_payment", {
	id,
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	appointmentId: text("appointment_id").notNull().references(() => serviceProviderAppointmentTable.id, { onDelete: "cascade" }),
	offeringId: text("offering_id").references(() => serviceProviderOfferingTable.id, { onDelete: "set null" }),
	status: text("status", { enum: ["pending", "captured", "failed", "refunded"] }).notNull().default("pending"),
	amount: real("amount").notNull(),
	discountAmount: real("discount_amount").notNull().default(0),
	currency: text("currency").notNull().default("INR"),
	provider: text("provider"),
	providerReference: text("provider_reference"),
	capturedAt: integer("captured_at", { mode: "timestamp_ms" }),
	...timestamps,
});

export const serviceProviderPaymentLedgerTable = createTable("service_provider_payment_ledger", {
	id,
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	paymentId: text("payment_id").notNull().references(() => serviceProviderPaymentTable.id, { onDelete: "cascade" }),
	type: text("type", { enum: ["capture", "refund", "fee", "payout"] }).notNull(),
	amount: real("amount").notNull(),
	currency: text("currency").notNull().default("INR"),
	metadata: text("metadata", { mode: "json" }).$type<Record<string, string | number | boolean | null>>(),
	...timestamps,
});

export const serviceProviderPayoutTable = createTable("service_provider_payout", {
	id,
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	schedule: text("schedule", { enum: ["weekly", "monthly"] }).notNull().default("weekly"),
	amount: real("amount").notNull(),
	currency: text("currency").notNull().default("INR"),
	status: text("status", { enum: ["scheduled", "processing", "paid", "failed"] }).notNull().default("scheduled"),
	scheduledAt: integer("scheduled_at", { mode: "timestamp_ms" }).notNull(),
	paidAt: integer("paid_at", { mode: "timestamp_ms" }),
	providerReference: text("provider_reference"),
	...timestamps,
});
