import { integer, real, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { userTable } from "../../user";
import { serviceTable } from "..";
import { relations, type InferSelectModel } from "drizzle-orm";
import { serviceProviderAppointmentTable } from "./appointment";
import { serviceSubscriptionTable } from "../subscription";
import { serviceProviderDateWiseScheduleTable } from "./date_wise_schedule";
import { serviceProviderOfferingTable } from "./offering";
import { serviceProviderCredentialTable } from "./credential";
import { serviceProviderTestimonialTable } from "./testimonial";
import { serviceProviderSocialLinkTable } from "./social_link";
import { serviceProviderWeeklyHoursTable } from "./weekly_hours";
import { serviceProviderStatTable } from "./stat";
import { serviceProviderSpecializationTable } from "./specialization";
import { serviceProviderClientTable } from "../client";
import { serviceProviderClientReviewTable } from "../client/review";
import { eventOrganizerTable } from "../../event/organizer";
import { eventRegistrationTable } from "../../event/registration";
import { articleProviderTable } from "../../article/provider";
import { serviceProviderPracticeLocationTable } from "./location";
import { providerPageContentTable, providerPageContentRevisionTable } from "./page-content";

export const serviceProviderAppointmentLocationModes = ["single", "multiple"] as const;
export type ServiceProviderAppointmentLocationMode =
	(typeof serviceProviderAppointmentLocationModes)[number];
export const serviceProviderProfileVisibilities = ["public", "unlisted", "private"] as const;
export type ServiceProviderProfileVisibility = (typeof serviceProviderProfileVisibilities)[number];
export type ServiceProviderPaymentSettings = {
	defaultTiming: "before_session" | "after_session";
	activeProvider: "razorpay" | null;
	providerConnected?: boolean;
	settlementCurrency: "INR";
	payoutSchedule: "weekly" | "monthly";
	patientCancellationCutoffMinutes: number;
	noShowRefund: boolean;
};

/**
 * A provider's public profile within a `service` vertical (today, always the
 * single "Osteopathy" service row) — the osteopath directory listing/profile.
 * Per-offering, credential, testimonial, social-link and schedule detail live
 * in the related tables below rather than as JSON columns here.
 *
 * Only fields universal across every vertical live as real columns —
 * vertical-specific headline stats ("Patients Treated" for osteopaths,
 * "Paintings Sold" for painters, ...) belong in `serviceProviderStatTable`
 * against a `serviceStatDefinitionTable` predefined per `service`.
 */
export const serviceProviderTable = createTable("service_provider", {
	id,
	userId: text("user_id")
		.notNull()
		.references(() => userTable.id, { onDelete: "cascade" }),
	serviceId: text("service_id")
		.notNull()
		.references(() => serviceTable.id, { onDelete: "no action" }),
	username: text("username").notNull().unique(),
	visibilityType: text("visibility_type", {
		enum: serviceProviderProfileVisibilities
	})
		.notNull()
		.default("public"),
	description: text("description"),
	/** Named venue/business, if any — e.g. "Acme Osteopathy Clinic", "Sunrise Photography Studio". */
	placeName: text("place_name"),
	careerStatus: text("career_status", {
		enum: ["student", "solo_practice", "clinic_or_group", "studying_and_practicing"]
	}),
	/** "Are you studying?" and "Are you practicing?" replace the single career status. Both can be yes. */
	isStudying: integer("is_studying", { mode: "boolean" }).notNull().default(false),
	isPracticing: integer("is_practicing", { mode: "boolean" }).notNull().default(false),
	studentStage: text("student_stage", {
		enum: ["entry_level", "midway", "final_year_internship", "postgraduate_specialization", "other"]
	}),
	professionalRole: text("professional_role", {
		enum: [
			"practicing_osteopath",
			"clinic_owner",
			"multi_location_leader",
			"student",
			"educator_trainer",
			"retired_osteopath",
			"other"
		]
	}),
	/** The key of one option in the Service's own practice setting list (`serviceTable.practiceSettings`). */
	practiceContext: text("practice_context"),
	practiceModel: text("practice_model", { enum: ["solo", "team", "both"] }),
	primarySpecialization: text("primary_specialization"),
	patientGroups: text("patient_groups", { mode: "json" }).$type<string[]>().notNull().default([]),
	profilePhotoUrl: text("profile_photo_url"),
	/** Where to find this provider in person, for directions — vertical-agnostic on purpose. */
	street: text("street").notNull(),
	city: text("city").notNull(),
	state: text("state").notNull(),
	postalCode: text("postal_code"),
	country: text("country").notNull().default("India"),
	supportPhone: text("support_phone").notNull(),
	whatsappNumber: text("whatsapp_number"),
	supportEmail: text("support_email").notNull(),
	yearsOfExperience: integer("years_of_experience").notNull(),
	/** Average rating (e.g. out of 5) — universal across verticals, like yearsOfExperience. */
	rating: real("rating"),
	bookingLink: text("booking_link"),
	googleMapLink: text("google_map_link"),
	/** Single location preserves the legacy address flow; Multiple is explicit opt-in. */
	appointmentLocationMode: text("appointment_location_mode", {
		enum: serviceProviderAppointmentLocationModes
	})
		.notNull()
		.default("single"),
	/**
	 * Controls how appointment requests become active bookings:
	 * - auto_approve: all new appointments are approved immediately
	 * - manual_approval: every appointment requires provider approval
	 * - smart_approval: first appointment requires approval; repeat visits can be auto-approved
	 */
	approvalMode: text("approval_mode", {
		enum: ["auto_approve", "manual_approval", "smart_approval"]
	})
		.notNull()
		.default("auto_approve"),
	/** OTP verification requirement before processing booking details. */
	bookingVerificationMode: text("booking_verification_mode", {
		enum: ["otp_required", "no_otp"]
	})
		.notNull()
		.default("no_otp"),
	/** How booking details are handed off to provider. */
	bookingDeliveryMode: text("booking_delivery_mode", {
		enum: ["platform", "wa_redirect", "both"]
	})
		.notNull()
		.default("platform"),
	/**
	 * Payment behavior for bookings:
	 * - none: no payment signal in booking flow
	 * - transfer_signal: user sees transfer/payment intent steps
	 * - platform_collect: platform payment capture (coming soon)
	 */
	bookingPaymentMode: text("booking_payment_mode", {
		enum: ["none", "transfer_signal", "platform_collect"]
	})
		.notNull()
		.default("none"),
	/** Channel used by platform notification integrations. */
	notifyVia: text("notify_via", { enum: ["none", "whatsapp", "sms", "email"] })
		.notNull()
		.default("none"),
	/** Provider-controlled destination for platform notifications (internal use). */
	notifyDestination: text("notify_destination"),
	/** Feature flag for payment capture rollout at provider level. */
	isPaymentCollectionEnabled: integer("is_payment_collection_enabled", { mode: "boolean" }).default(false),
	paymentSettings: text("payment_settings", { mode: "json" }).$type<ServiceProviderPaymentSettings>().notNull().default({
		defaultTiming: "before_session",
		activeProvider: "razorpay",
		settlementCurrency: "INR",
		payoutSchedule: "weekly",
		patientCancellationCutoffMinutes: 60,
		noShowRefund: false,
	}),
	/** Whether provider allows offline/on-demand booking creation. */
	allowOfflineAppointments: integer("allow_offline_appointments", { mode: "boolean" })
		.default(true),
	/** Whether provider allows transfer flow for their appointments. */
	allowTransferableAppointments: integer("allow_transferable_appointments", { mode: "boolean" })
		.default(false),
	/** IANA timezone the weekly hours / date overrides / opensAt-closesAt below are expressed in. */
	timezone: text("timezone").notNull().default("Asia/Kolkata"),
	bufferBeforeMinutes: integer("buffer_before_minutes").notNull().default(0),
	bufferAfterMinutes: integer("buffer_after_minutes").notNull().default(0),
	/**
	 * Booking policy limits. Null means unlimited for the two maximums.
	 * Zero minimum notice preserves the "book immediately" behavior.
	 */
	maxAdvanceBookingDays: integer("max_advance_booking_days"),
	minimumBookingNoticeMinutes: integer("minimum_booking_notice_minutes").notNull().default(60),
	maxBookingsPerDay: integer("max_bookings_per_day"),
	/** Denormalized cache derived from weeklyHours at write time — cheap directory-listing filters/sorts. */
	opensAt: text("opens_at").notNull().default("09:00"),
	closesAt: text("closes_at").notNull().default("17:00"),
	workingDays: text("working_days", { mode: "json" })
		.$type<string[]>()
		.notNull()
		.default(["Mon", "Tue", "Wed", "Thu", "Fri"]),
	status: text("status", { enum: ["pending", "active", "inactive", "suspended"] })
		.notNull()
		.default("pending"),
	...timestamps
});

export type ServiceProvider = InferSelectModel<typeof serviceProviderTable>;

export const serviceProviderRelation = relations(serviceProviderTable, ({ one, many }) => ({
	user: one(userTable, {
		fields: [serviceProviderTable.userId],
		references: [userTable.id]
	}),
	service: one(serviceTable, {
		fields: [serviceProviderTable.serviceId],
		references: [serviceTable.id]
	}),
	appointments: many(serviceProviderAppointmentTable),
	clients: many(serviceProviderClientTable),
	clientReviews: many(serviceProviderClientReviewTable),
	subscriptions: many(serviceSubscriptionTable),
	dateWiseScheduleList: many(serviceProviderDateWiseScheduleTable),
	weeklyHours: many(serviceProviderWeeklyHoursTable),
	practiceLocations: many(serviceProviderPracticeLocationTable),
	offerings: many(serviceProviderOfferingTable),
	credentials: many(serviceProviderCredentialTable),
	testimonials: many(serviceProviderTestimonialTable),
	socialLinks: many(serviceProviderSocialLinkTable),
	stats: many(serviceProviderStatTable),
	specializations: many(serviceProviderSpecializationTable),
	eventOrganizations: many(eventOrganizerTable),
	eventRegistrations: many(eventRegistrationTable),
	articles: many(articleProviderTable),
	pageContent: one(providerPageContentTable),
	pageContentRevisions: many(providerPageContentRevisionTable)
}));
