import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { userTable } from "../user";
import { applicationTable } from "./index";

/**
 * Applicant submission for an organization-specific job application.
 * 
 * PREREQUISITE: User must be verified through platform service application first
 * (unless the application has requiresPlatformVerification = false).
 * 
 * This stores the candidate's job application for organization-posted roles.
 * Once approved, this creates the employment/engagement relationship with the org.
 */
export const applicationApplicantTable = createTable("application_applicant", {
	id,
	
	// References
	userId: text("user_id")
		.notNull()
		.references(() => userTable.id, { onDelete: "cascade" }),
	applicationId: text("application_id")
		.notNull()
		.references(() => applicationTable.id, { onDelete: "cascade" }),
	
	// Verification funnel tracking
	/**
	 * If user came from service application flow (saw org job → applied for verification first),
	 * this links to their service applicant record. Helps track conversion funnel.
	 */
	sourceServiceApplicantId: text("source_service_applicant_id"),
	
	// Basic applicant information
	fullName: text("full_name").notNull(),
	email: text("email").notNull(),
	phone: text("phone").notNull(),
	
	// Location
	city: text("city"),
	state: text("state"),
	country: text("country").default("India"),
	
	// Professional information
	yearsOfExperience: integer("years_of_experience"),
	currentPosition: text("current_position"),
	currentCompany: text("current_company"),
	
	// Education
	/** Highest education level */
	educationLevel: text("education_level", {
		enum: ["high-school", "diploma", "bachelors", "masters", "doctorate", "other"]
	}),
	/** Educational qualifications (JSON array of degree objects) */
	qualifications: text("qualifications", { mode: "json" })
		.$type<
			Array<{
				degree: string;
				institution: string;
				year: string;
				field?: string;
			}>
		>()
		.notNull()
		.default([]),
	
	// Certifications
	/** Professional certifications (JSON array) */
	certifications: text("certifications", { mode: "json" })
		.$type<
			Array<{
				title: string;
				issuer: string;
				issueDate?: string;
				expiryDate?: string;
				credentialId?: string;
			}>
		>()
		.notNull()
		.default([]),
	
	// Application materials
	/** Resume/CV file URL */
	resumeUrl: text("resume_url"),
	/** Cover letter text or file URL */
	coverLetter: text("cover_letter"),
	/** Portfolio URL or file URL */
	portfolioUrl: text("portfolio_url"),
	/** Additional documents (JSON array of file objects) */
	additionalDocuments: text("additional_documents", { mode: "json" })
		.$type<
			Array<{
				name: string;
				url: string;
				type: string;
			}>
		>()
		.notNull()
		.default([]),
	
	// Application responses
	/** Salary expectations */
	expectedSalary: integer("expected_salary"),
	/** Currency for expected salary */
	expectedSalaryCurrency: text("expected_salary_currency").default("INR"),
	/** Salary period expectations */
	expectedSalaryPeriod: text("expected_salary_period", {
		enum: ["hourly", "daily", "monthly", "yearly"]
	}),
	/** Availability/Notice period (in days) */
	noticePeriodDays: integer("notice_period_days"),
	/** Available start date */
	availableFrom: integer("available_from", { mode: "timestamp_ms" }),
	
	// Custom question responses (JSON map of question ID -> answer)
	customResponses: text("custom_responses", { mode: "json" })
		.$type<Record<string, unknown>>()
		.notNull()
		.default({}),
	
	// Social/professional links
	linkedinUrl: text("linkedin_url"),
	websiteUrl: text("website_url"),
	otherLinks: text("other_links", { mode: "json" })
		.$type<Array<{ platform: string; url: string }>>()
		.notNull()
		.default([]),
	
	// Application status
	status: text("status", {
		enum: ["pending", "under-review", "shortlisted", "rejected", "accepted", "withdrawn"]
	})
		.notNull()
		.default("pending"),
	/** Internal notes from reviewers (not visible to applicant) */
	reviewNotes: text("review_notes"),
	/** When the application was reviewed */
	reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
	/** User ID of the person who reviewed */
	reviewedBy: text("reviewed_by"),
	
	// Consent and agreements
	consent: integer("consent", { mode: "boolean" }).notNull().default(false),
	
	...timestamps
});

export type ApplicationApplicant = InferSelectModel<typeof applicationApplicantTable>;

export const applicationApplicantRelation = relations(applicationApplicantTable, ({ one }) => ({
	user: one(userTable, {
		fields: [applicationApplicantTable.userId],
		references: [userTable.id]
	}),
	application: one(applicationTable, {
		fields: [applicationApplicantTable.applicationId],
		references: [applicationTable.id]
	})
}));
