import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { applicationApplicantTable } from "./applicant";
import { applicationServiceTable } from "./service";
import { applicationOrganizationTable } from "./organization";
import { applicationPosterTable } from "./poster";

/**
 * ORGANIZATION JOB POSTINGS - Real employment/hiring opportunities posted by
 * organizations, services, or practitioners on the platform.
 * 
 * ⚠️  SEPARATE FROM PLATFORM VERIFICATION APPLICATIONS
 * - Service applications (service/application.ts) = Platform verification of professional credentials
 * - Organization applications (this table) = Actual job postings for hiring
 * 
 * VERIFICATION REQUIREMENT:
 * Users must complete platform verification (service application) BEFORE they can
 * apply to organization job postings. This ensures only verified professionals apply.
 * 
 * Flow:
 * 1. User sees org job posting → "Apply Now"
 * 2. If not verified → Redirected to service verification first
 * 3. Completes verification → Gets approved by platform
 * 4. Can now apply to organization job postings
 * 
 * Examples:
 * - "Downtown Clinic hiring Osteopath Practitioner" (requires osteopathy verification)
 * - "Wellness Center hiring Receptionist" (may not require verification)
 * - "Yoga Studio hiring Instructor" (requires yoga verification)
 */
export const applicationTable = createTable("application", {
	id,
	
	// Basic information
	title: text("title").notNull(),
	/** URL-friendly slug for the application, globally unique */
	slug: text("slug").notNull().unique(),
	description: text("description").notNull(),
	/** Detailed job description, requirements, responsibilities (Markdown supported) */
	fullDescription: text("full_description"),
	
	// Application type
	/** Type of job posting: job, internship, volunteer, student-program */
	applicationType: text("application_type", {
		enum: ["job", "internship", "volunteer", "student-program", "fellowship", "other"]
	})
		.notNull()
		.default("job"),
	
	// Employment/engagement details
	/** Employment type: full-time, part-time, contract, freelance */
	employmentType: text("employment_type", {
		enum: ["full-time", "part-time", "contract", "freelance", "temporary", "other"]
	}),
	/** Work mode: on-site, remote, hybrid */
	workMode: text("work_mode", { enum: ["on-site", "remote", "hybrid"] })
		.notNull()
		.default("on-site"),
	
	// Location
	/** City where the position is located */
	city: text("city"),
	/** State/Province */
	state: text("state"),
	/** Country */
	country: text("country").default("India"),
	
	// Experience and qualifications
	/** Minimum years of experience required */
	minExperience: integer("min_experience"),
	/** Maximum years of experience (null = no upper limit) */
	maxExperience: integer("max_experience"),
	/** Required qualifications/degrees/certifications (JSON array of strings) */
	requiredQualifications: text("required_qualifications", { mode: "json" })
		.$type<string[]>()
		.notNull()
		.default([]),
	/** Preferred/optional qualifications (JSON array of strings) */
	preferredQualifications: text("preferred_qualifications", { mode: "json" })
		.$type<string[]>()
		.notNull()
		.default([]),
	
	// Compensation
	/** Whether salary/compensation info is disclosed */
	showsCompensation: integer("shows_compensation", { mode: "boolean" })
		.notNull()
		.default(false),
	/** Minimum salary/compensation (if disclosed) */
	minSalary: integer("min_salary"),
	/** Maximum salary/compensation (if disclosed) */
	maxSalary: integer("max_salary"),
	/** Currency code (ISO 4217, e.g. "INR", "USD") */
	currency: text("currency").default("INR"),
	/** Salary period: hourly, monthly, yearly */
	salaryPeriod: text("salary_period", {
		enum: ["hourly", "daily", "monthly", "yearly"]
	}),
	
	// Application settings
	/** Whether applications are currently being accepted */
	acceptingApplications: integer("accepting_applications", { mode: "boolean" })
		.notNull()
		.default(true),
	/** Application deadline (ISO 8601 timestamp) */
	applicationDeadline: integer("application_deadline", { mode: "timestamp_ms" }),
	/** Maximum number of applicants (null = unlimited) */
	maxApplicants: integer("max_applicants"),
	/** Current number of applicants (denormalized for quick checks) */
	currentApplicants: integer("current_applicants").notNull().default(0),
	/** Whether applications require manual review/approval */
	requiresReview: integer("requires_review", { mode: "boolean" })
		.notNull()
		.default(true),
	
	// Platform verification prerequisites
	/** 
	 * Whether applicant must be verified through platform service application first.
	 * If true, only users who've completed service verification can apply.
	 * If false, anyone can apply (e.g., for non-practitioner roles like receptionist).
	 */
	requiresPlatformVerification: integer("requires_platform_verification", { mode: "boolean" })
		.notNull()
		.default(true),
	/**
	 * Comma-separated list of service slugs that satisfy the verification requirement.
	 * E.g., "osteopathy,physiotherapy" means verified in either service can apply.
	 * Empty/null = any verified user can apply.
	 */
	acceptedVerificationServices: text("accepted_verification_services"),
	/**
	 * Optional: Link to a specific service application that users should complete first.
	 * When user isn't verified, we can redirect them to this application to start verification.
	 */
	recommendedServiceApplicationId: text("recommended_service_application_id"),
	
	// Required application fields
	/** Whether resume/CV upload is required */
	requiresResume: integer("requires_resume", { mode: "boolean" })
		.notNull()
		.default(true),
	/** Whether cover letter is required */
	requiresCoverLetter: integer("requires_cover_letter", { mode: "boolean" })
		.notNull()
		.default(false),
	/** Whether portfolio/work samples are required */
	requiresPortfolio: integer("requires_portfolio", { mode: "boolean" })
		.notNull()
		.default(false),
	/** Custom questions (JSON array of question objects) */
	customQuestions: text("custom_questions", { mode: "json" })
		.$type<
			Array<{
				id: string;
				question: string;
				type: "text" | "textarea" | "select" | "multiselect" | "file";
				required: boolean;
				options?: string[];
			}>
		>()
		.notNull()
		.default([]),
	
	// Publishing status
	status: text("status", {
		enum: ["draft", "published", "closed", "archived"]
	})
		.notNull()
		.default("draft"),
	/** When the application was published (null if still draft) */
	publishedAt: integer("published_at", { mode: "timestamp_ms" }),
	
	// Engagement metrics
	/** Total view count */
	viewCount: integer("view_count").notNull().default(0),
	/** Total application count - denormalized for performance */
	applicationCount: integer("application_count").notNull().default(0),
	
	// SEO
	/** SEO meta description */
	metaDescription: text("meta_description"),
	/** SEO keywords (comma-separated or JSON array) */
	keywords: text("keywords"),
	
	...timestamps
});

export type Application = InferSelectModel<typeof applicationTable>;

export const applicationRelation = relations(applicationTable, ({ many }) => ({
	applicants: many(applicationApplicantTable),
	services: many(applicationServiceTable),
	organizations: many(applicationOrganizationTable),
	posters: many(applicationPosterTable)
}));
