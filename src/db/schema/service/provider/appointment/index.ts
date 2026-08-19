import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../../utils";
import { serviceProviderTable } from "..";
import { serviceProviderOfferingTable } from "../offering";
import { serviceProviderClientTable } from "../../client";
import { serviceProviderClientReviewTable } from "../../client/review";
import { userTable } from "../../../user";
import { serviceProviderPracticeLocationTable } from "../location";
import { relations, type InferInsertModel, type InferSelectModel } from "drizzle-orm";

export type AppointmentLocationSnapshot = {
	id: string;
	name: string;
	street: string;
	city: string;
	state: string;
	postalCode: string | null;
	country: string;
	supportPhone: string | null;
	googleMapLink: string | null;
};

export type AppointmentOfferingSnapshot = {
	id: string;
	name: string;
	description: string | null;
	durationMinutes: number;
	price: number;
	isPriceSharedByProvider: boolean;
	currency: string;
};

/**
 * A booked appointment. `startAt`/`endAt` are absolute UTC instants (computed
 * server-side from the requested provider-local date/time — see
 * `$lib/booking`'s `zonedTimeToUtc`), so they compare directly against other
 * appointments regardless of timezone or DST. `userId` is whichever (possibly
 * anonymous) session made the booking; the patient's own contact details are
 * captured directly since they don't necessarily have an account of their own.
 */
export const serviceProviderAppointmentTable = createTable("service_provider_appointment", {
	id,
	userId: text("user_id").references(() => userTable.id, { onDelete: "cascade" }),
	serviceProviderId: text("service_provider_id")
		.notNull()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	offeringId: text("offering_id").references(() => serviceProviderOfferingTable.id, {
		onDelete: "set null"
	}),
	locationId: text("location_id").references(() => serviceProviderPracticeLocationTable.id, {
		onDelete: "set null"
	}),
	/** Populated when a terminal status freezes the then-current live location. */
	locationSnapshot: text("location_snapshot", { mode: "json" }).$type<AppointmentLocationSnapshot>(),
	/** Populated alongside locationSnapshot at the terminal-status boundary. */
	offeringSnapshot: text("offering_snapshot", { mode: "json" }).$type<AppointmentOfferingSnapshot>(),
	/** Payment timing snapshot captured when the Appointment is created. */
	paymentTiming: text("payment_timing", { enum: ["before_session", "after_session"] }),
	clientId: text("client_id").references(() => serviceProviderClientTable.id, {
		onDelete: "set null"
	}),
	/** Snapshot fields from booking time. Canonical profile lives on service_provider_client. */
	patientName: text("patient_name").notNull(),
	patientEmail: text("patient_email").notNull(),
	patientPhone: text("patient_phone").notNull(),
	notes: text("notes"),
	/** Booking origin: online platform flow or provider-created offline flow. */
	source: text("source", { enum: ["platform_online", "provider_offline"] })
		.notNull()
		.default("platform_online"),
	/** How this booking was verified before provider handoff. */
	verificationMethod: text("verification_method", { enum: ["none", "otp"] })
		.notNull()
		.default("none"),
	verificationStatus: text("verification_status", {
		enum: ["not_required", "pending", "verified", "failed"]
	})
		.notNull()
		.default("not_required"),
	/** Platform notification state for provider handoff channels. */
	notificationStatus: text("notification_status", {
		enum: ["not_applicable", "pending", "sent", "failed"]
	})
		.notNull()
		.default("not_applicable"),
	/** Payment state for transfer-signal and future gateway collection flows. */
	paymentStatus: text("payment_status", {
		enum: ["not_required", "transfer_signal", "pending", "completed", "failed"]
	})
		.notNull()
		.default("not_required"),
	/** Whether this appointment can be transferred per provider policy. */
	isTransferable: integer("is_transferable", { mode: "boolean" }).notNull().default(false),
	// no relationship defined as such it's throwing a type-error
	transferredFromAppointmentId: text("transferred_from_appointment_id"),
	transferReason: text("transfer_reason"),
	createdByRole: text("created_by_role", { enum: ["client", "provider", "admin", "system"] })
		.notNull()
		.default("client"),
	startAt: integer("start_at", { mode: "timestamp_ms" }).notNull(),
	endAt: integer("end_at", { mode: "timestamp_ms" }).notNull(),
	/**
	 * Unified lifecycle status for appointment requests and confirmed bookings.
	 *
	 * requested/pending -> accepted/confirmed -> completed
	 * requested/pending -> rejected/withdrawn/cancelled
	 */
	status: text("status", {
		enum: [
			"requested",
			"pending",
			"accepted",
			"confirmed",
			"rejected",
			"withdrawn",
			"cancelled",
			"completed",
			"no-show"
		]
	})
		.notNull()
		.default("pending"),
	/** Optional reason for non-happy-path transitions like rejected/withdrawn/cancelled */
	statusReason: text("status_reason"),
	...timestamps
});

export type ServiceProviderAppointment = InferSelectModel<typeof serviceProviderAppointmentTable>;
export type InsertServiceProviderAppointment = InferInsertModel<
	typeof serviceProviderAppointmentTable
>;

export const serviceProviderAppointmentRelation = relations(
	serviceProviderAppointmentTable,
	({ one, many }) => ({
		user: one(userTable, {
			fields: [serviceProviderAppointmentTable.userId],
			references: [userTable.id]
		}),
		serviceProvider: one(serviceProviderTable, {
			fields: [serviceProviderAppointmentTable.serviceProviderId],
			references: [serviceProviderTable.id]
		}),
		offering: one(serviceProviderOfferingTable, {
			fields: [serviceProviderAppointmentTable.offeringId],
			references: [serviceProviderOfferingTable.id]
		}),
		location: one(serviceProviderPracticeLocationTable, {
			fields: [serviceProviderAppointmentTable.locationId],
			references: [serviceProviderPracticeLocationTable.id]
		}),
		client: one(serviceProviderClientTable, {
			fields: [serviceProviderAppointmentTable.clientId],
			references: [serviceProviderClientTable.id]
		}),
		transferredFrom: one(serviceProviderAppointmentTable, {
			fields: [serviceProviderAppointmentTable.transferredFromAppointmentId],
			references: [serviceProviderAppointmentTable.id],
			relationName: "appointment_transfers"
		}),
		transferredTo: many(serviceProviderAppointmentTable, {
			relationName: "appointment_transfers"
		}),
		reviews: many(serviceProviderClientReviewTable)
	})
);
