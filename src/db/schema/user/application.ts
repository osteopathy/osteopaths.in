import { index, integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { serviceTable } from "../service/index";
import { serviceProviderTable } from "../service/provider";
import { userTable } from ".";
import { relations, type InferSelectModel } from "drizzle-orm";

/**
 * PLATFORM VERIFICATION APPLICATION - User submissions for service verification
 * and onboarding to the platform.
 *
 * This is the GATEWAY to the platform - users must complete and get approved
 * on one of these applications before they can:
 * - Become a service provider
 * - Apply to organization-specific job postings
 * - Access provider-only features
 *
 * Simplified from user_application table - focuses on essential verification
 * fields without testimonials, social links, and other provider-specific details
 * that can be added later to the service_provider table after approval.
 *
 * Flow:
 * 1. User submits application for a service (osteopathy, yoga, etc.)
 * 2. Platform admins review credentials and professional background
 * 3. If approved -> Creates service_provider record and links it
 * 4. User is now verified and can apply to org jobs or create provider profile
 *
 * Examples:
 * - "Osteopathy Practitioner Verification" (verify credentials)
 * - "Yoga Instructor Application" (verify certification)
 */
export const userApplicationTable = createTable(
	"user_application",
	{
		id,

		// References
		userId: text("user_id")
			.notNull()
			.references(() => userTable.id, { onDelete: "cascade" }),
		serviceId: text("service_id")
			.notNull()
			.references(() => serviceTable.id, { onDelete: "cascade" }),
		/** Set when application is approved and provider profile is created */
		serviceProviderId: text("service_provider_id").references(() => serviceProviderTable.id, {
			onDelete: "set null"
		}),

		// Basic professional info
		fullName: text("full_name").notNull(),
		email: text("email").notNull(),
		phone: text("phone").notNull(),
		/** Public profile username/slug if approved */
		username: text("username"),
		/** Brief professional bio/description */
		description: text("description"),

		// Credentials and experience
		/** Professional credentials/certifications */
		credentials: text("credentials", { mode: "json" })
			.$type<
				Array<{
					title: string;
					description?: string;
					issuerName: string;
					issuerUrl?: string;
					validFrom?: string;
					validUntil?: string;
					evidenceUrl: string;
					isPublic: boolean;
				}>
			>()
			.notNull()
			.default([]),
		yearsOfExperience: integer("years_of_experience"),

		// Practice location
		clinicName: text("clinic_name"),
		clinicStreet: text("clinic_street"),
		clinicCity: text("clinic_city"),
		clinicState: text("clinic_state"),
		clinicPostalCode: text("clinic_postal_code"),
		clinicCountry: text("clinic_country").default("India"),

		// Contact information
		supportPhone: text("support_phone"),
		whatsappNumber: text("whatsapp_number"),
		supportEmail: text("support_email"),

		// Public profile / booking metadata captured during onboarding
		patientsTreated: integer("patients_treated"),
		bookingLink: text("booking_link"),
		googleMapLink: text("google_map_link"),
		timezone: text("timezone").default("Asia/Kolkata"),
		bufferBeforeMinutes: integer("buffer_before_minutes").default(0),
		bufferAfterMinutes: integer("buffer_after_minutes").default(0),
		weeklyAvailability: text("weekly_availability", { mode: "json" })
			.$type<Record<string, Array<{ startTime: string; endTime: string }>>>()
			.notNull()
			.default({}),
		socialLinks: text("social_links", { mode: "json" })
			.$type<Array<{ platform: string; url: string }>>()
			.notNull()
			.default([]),
		testimonials: text("testimonials", { mode: "json" })
			.$type<Array<{ patientName: string; message?: string; patientPhotoUrl?: string }>>()
			.notNull()
			.default([]),
		videoTestimonials: text("video_testimonials", { mode: "json" })
			.$type<Array<{ patientName: string; videoUrl: string }>>()
			.notNull()
			.default([]),

		// Services offered (brief description for verification)
		/** Services/treatments offered - simplified version */
		servicesOffered: text("services_offered", { mode: "json" })
			.$type<Array<{ name: string; description?: string; price: number; currency: string; duration: number }>>()
			.notNull()
			.default([]),

		/**
		 * Provider-profile fields collected during onboarding that have no
		 * dedicated column on this table (everything else needed to build a
		 * `service_provider` row already lives on the columns above). Kept so
		 * a `manual` review-mode approval can build the full provider row
		 * later without re-asking the applicant or duplicating the whole
		 * onboarding payload onto this table.
		 */
		providerProfileDraft: text("provider_profile_draft", { mode: "json" }).$type<{
			careerStatus?: string;
			studentStage?: string;
			professionalRole?: string;
			practiceContext?: string;
			practiceModel?: string;
			primarySpecialization?: string;
			patientGroups?: string[];
			profilePhotoUrl?: string;
		}>(),

		// Application status
		status: text("status", {
			enum: ["pending", "under-review", "approved", "rejected"]
		})
			.notNull()
			.default("pending"),
		/** Admin notes during review (not visible to applicant) */
		reviewNotes: text("review_notes"),
		/** When the application was reviewed */
		reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
		/** Admin user ID who reviewed */
		reviewedBy: text("reviewed_by"),

		// Consent
		consent: integer("consent", { mode: "boolean" }).notNull().default(false),

		...timestamps
	},
	(table) => [
		index("user_application_user_id_idx").on(table.userId),
		index("user_application_service_id_idx").on(table.serviceId),
		index("user_application_service_user_idx").on(table.serviceId, table.userId)
	]
);

export type UserApplication = InferSelectModel<typeof userApplicationTable>;

export const userApplicationRelation = relations(userApplicationTable, ({ one }) => ({
	user: one(userTable, {
		fields: [userApplicationTable.userId],
		references: [userTable.id]
	}),
	service: one(serviceTable, {
		fields: [userApplicationTable.serviceId],
		references: [serviceTable.id]
	}),
	serviceProvider: one(serviceProviderTable, {
		fields: [userApplicationTable.serviceProviderId],
		references: [serviceProviderTable.id]
	})
}));
