import { text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { serviceProviderTable } from "./provider";
import { serviceStatDefinitionTable } from "./stat_definition";
import { serviceSpecializationTable } from "./specialization";
import { userApplicationTable } from "../user/application";
import { organizationTable } from "../organization";
import { articleServiceTable } from "../article/service";

/**
 * Lifecycle of a Service vertical, managed from the admin console:
 * - draft: created but not yet open — no onboarding, no public listing.
 * - active: open for new provider onboarding and publicly listed.
 * - retired: blocks new onboarding only; existing providers untouched and
 *   stay publicly listed. Reversible back to active.
 * - deactivated: blocks new onboarding and unlists every provider under the
 *   Service from public/directory view, without deleting any data.
 *   Reversible back to active.
 */
export const serviceStatuses = ["draft", "active", "retired", "deactivated"] as const;
export type ServiceStatus = (typeof serviceStatuses)[number];

/**
 * Governs whether a new onboarding application (`userApplicationTable`) for
 * this Service must go through the platform-admin review queue before a
 * `service_provider` row is created:
 * - manual: every application lands as `pending` and needs an admin to
 *   approve it (creating the provider row) or reject it.
 * - auto_approve: the provider row is created immediately on submission,
 *   with the application recorded as already `approved`.
 *
 * This is a DISTINCT concept from `serviceProviderTable.approvalMode`, which
 * governs whether an already-onboarded provider's *booking requests* need
 * approval — the two must never be conflated.
 */
export const applicationReviewModes = ["manual", "auto_approve"] as const;
export type ApplicationReviewMode = (typeof applicationReviewModes)[number];

/**
 * Per-Service tweaks to the shared onboarding form: a whitelisted field is
 * hidden and its `defaultValue` submitted instead. Key present = hidden.
 */
export type OnboardingFieldOverrides = Record<string, { defaultValue?: string | string[] }>;

export const serviceTable = createTable("service", {
	id,
	name: text("name").notNull(),
	/** URL segment identifying this vertical, e.g. "osteopathy". Immutable
	 * after creation — never exposed for edit once the row is saved. */
	slug: text("slug").notNull().unique(),
	description: text("description").notNull(),
	status: text("status", { enum: serviceStatuses }).notNull().default("draft"),
	/** Defaults to "manual" for newly created Services — an admin opts a
	 * Service into "auto_approve" once they judge it low-risk enough not to
	 * need per-application verification. See `applicationReviewModes` above. */
	applicationReviewMode: text("application_review_mode", { enum: applicationReviewModes })
		.notNull()
		.default("manual"),
	/** This vertical's own (hidden, never user-facing) organization — used
	 * purely to scope admin/verification permissions per vertical via the
	 * better-auth `organization` plugin's member roles. A real, visible
	 * clinic/cohort is a wholly separate `organizationTable` row a provider
	 * additionally joins — never nested under this one. */
	organizationId: text("organization_id").references(() => organizationTable.id, {
		onDelete: "no action"
	}),
	/** Onboarding-form fields this Service hides, each with the default value
	 * submitted in its place. Key present = hidden. Whitelisted server-side to
	 * the fields in `HIDEABLE_ONBOARDING_FIELDS`. */
	onboardingFieldOverrides: text("onboarding_field_overrides", { mode: "json" })
		.$type<OnboardingFieldOverrides>()
		.notNull()
		.default({}),
	...timestamps
});

export type Service = InferSelectModel<typeof serviceTable>;

export const serviceRelation = relations(serviceTable, ({ one, many }) => ({
	organization: one(organizationTable, {
		fields: [serviceTable.organizationId],
		references: [organizationTable.id]
	}),
	providers: many(serviceProviderTable),
	statDefinitions: many(serviceStatDefinitionTable),
	specializations: many(serviceSpecializationTable),
	applications: many(userApplicationTable),
	articles: many(articleServiceTable)
}));
