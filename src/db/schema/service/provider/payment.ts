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


/** Immutable non-tax payment receipt issued after gateway-confirmed capture. */
export const serviceProviderPaymentReceiptTable = createTable("service_provider_payment_receipt", {
	id,
	paymentId: text("payment_id").notNull().unique().references(() => serviceProviderPaymentTable.id, { onDelete: "cascade" }),
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	receiptNumber: text("receipt_number").notNull().unique(),
	providerName: text("provider_name").notNull(),
	clientName: text("client_name").notNull(),
	clientEmail: text("client_email"),
	offeringName: text("offering_name"),
	appointmentStartAt: integer("appointment_start_at", { mode: "timestamp_ms" }).notNull(),
	amount: real("amount").notNull(),
	currency: text("currency").notNull().default("INR"),
	gatewayPaymentId: text("gateway_payment_id").notNull(),
	issuedAt: integer("issued_at", { mode: "timestamp_ms" }).notNull(),
	...timestamps,
});

export const serviceProviderPaymentLedgerTable = createTable("service_provider_payment_ledger", {
	id,
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	paymentId: text("payment_id").notNull().references(() => serviceProviderPaymentTable.id, { onDelete: "cascade" }),
	paymentTransferId: text("payment_transfer_id").references(() => serviceProviderPaymentTransferTable.id, { onDelete: "set null" }),
	type: text("type", { enum: ["capture", "transfer", "refund", "transfer_reversal", "fee", "payout"] }).notNull(),
	amount: real("amount").notNull(),
	currency: text("currency").notNull().default("INR"),
	metadata: text("metadata", { mode: "json" }).$type<Record<string, string | number | boolean | null>>(),
	...timestamps,
});

/** Provider-owned Razorpay Route connection metadata. Credentials remain in server secrets. */
export const serviceProviderRazorpayConnectionTable = createTable("service_provider_razorpay_connection", {
	id,
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	accountId: text("account_id").notNull(),
	environment: text("environment", { enum: ["test", "live"] }).notNull(),
	status: text("status", { enum: ["pending", "active", "suspended", "disconnected", "failed"] }).notNull().default("pending"),
	connectedAt: integer("connected_at", { mode: "timestamp_ms" }),
	disconnectedAt: integer("disconnected_at", { mode: "timestamp_ms" }),
	lastVerifiedAt: integer("last_verified_at", { mode: "timestamp_ms" }),
	lastError: text("last_error"),
	metadata: text("metadata", { mode: "json" }).$type<Record<string, string | number | boolean | null>>(),
	...timestamps,
});

/** An auditable Razorpay Route transfer attempt, separate from the client-facing Payment aggregate. */
export const serviceProviderPaymentTransferTable = createTable("service_provider_payment_transfer", {
	id,
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	paymentId: text("payment_id").notNull().references(() => serviceProviderPaymentTable.id, { onDelete: "cascade" }),
	appointmentId: text("appointment_id").notNull().references(() => serviceProviderAppointmentTable.id, { onDelete: "cascade" }),
	providerReference: text("provider_reference").unique(),
	amount: real("amount").notNull(),
	currency: text("currency").notNull().default("INR"),
	status: text("status", { enum: ["pending", "processed", "failed", "reversed"] }).notNull().default("pending"),
	retryCount: integer("retry_count").notNull().default(0),
	lastAttemptAt: integer("last_attempt_at", { mode: "timestamp_ms" }),
	failureReason: text("failure_reason"),
	reversedAt: integer("reversed_at", { mode: "timestamp_ms" }),
	metadata: text("metadata", { mode: "json" }).$type<Record<string, string | number | boolean | null>>(),
	...timestamps,
});

/** Razorpay webhook receipt and deduplication record. The event ID is the idempotency key. */
export const razorpayWebhookEventTable = createTable("razorpay_webhook_event", {
	id,
	eventId: text("event_id").notNull().unique(),
	eventType: text("event_type"),
	payloadHash: text("payload_hash").notNull(),
	signatureVerified: integer("signature_verified", { mode: "boolean" }).notNull().default(false),
	status: text("status", { enum: ["received", "processed", "ignored", "failed"] }).notNull().default("received"),
	processedAt: integer("processed_at", { mode: "timestamp_ms" }),
	error: text("error"),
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
