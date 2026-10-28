import { DEFAULT_TIME_ZONE } from "#/lib/time-zone";
import { and, desc, eq } from "drizzle-orm";
import { db } from "#/db";
import {
	organizationMemberTable,
	organizationTeamMemberTable,
	organizationTeamTable,
	serviceCommunityMembershipTable,
	serviceProviderCredentialTable,
	serviceProviderOfferingTable,
	serviceProviderLocationOfferingTable,
	serviceProviderPracticeLocationTable,
	serviceProviderSocialLinkTable,
	serviceProviderTable,
	serviceProviderTestimonialTable,
	serviceProviderWeeklyHoursTable,
	serviceTable,
	userApplicationTable,
	userTable,
} from "#/db/schema";
import { auth } from "#/lib/auth";
import { serviceSlugExists } from "#/lib/service-registry.server";
import type {
	OnboardingPrefillResponse,
	OnboardingStatusResponse,
	SubmitOnboardingResponse,
	ProviderCareerStatus,
	ProviderStudentStage,
	ProviderProfessionalRole,
	ProviderPracticeModel,
} from "./types";
import type { OnboardingFieldsPayload } from "./onboarding.form";
import { normalizeOverrides, parseOnboardingPayload } from "./onboarding-overrides";
import { buildOnboardingOfferings } from "./onboarding-offerings";
import { resolveDefaultOffering } from "#/features/admin/services/service-settings";

type DatabaseExecutor = Pick<typeof db, "query" | "insert" | "update">;

const WEEKDAY_MAP: Record<string, "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun"> = {
	monday: "Mon",
	tuesday: "Tue",
	wednesday: "Wed",
	thursday: "Thu",
	friday: "Fri",
	saturday: "Sat",
	sunday: "Sun",
	mon: "Mon",
	tue: "Tue",
	wed: "Wed",
	thu: "Thu",
	fri: "Fri",
	sat: "Sat",
	sun: "Sun",
};

function toIsoDate(value: unknown): string | undefined {
	if (!value) {
		return undefined;
	}

	if (value instanceof Date && !Number.isNaN(value.getTime())) {
		return value.toISOString();
	}

	if (typeof value === "string") {
		const parsed = new Date(value);
		if (!Number.isNaN(parsed.getTime())) {
			return parsed.toISOString();
		}
	}

	return undefined;
}

function getUrlFromUploadValue(value: unknown): string | undefined {
	if (typeof value === "string") {
		const trimmed = value.trim();
		return trimmed.length > 0 ? trimmed : undefined;
	}

	if (!value || typeof value !== "object") {
		return undefined;
	}

	const record = value as { url?: unknown; ufsUrl?: unknown };
	if (typeof record.url === "string" && record.url.trim().length > 0) {
		return record.url.trim();
	}

	if (typeof record.ufsUrl === "string" && record.ufsUrl.trim().length > 0) {
		return record.ufsUrl.trim();
	}

	return undefined;
}

function getUploadUrls(value: unknown): string[] {
	if (Array.isArray(value)) {
		return value
			.map((item) => getUrlFromUploadValue(item))
			.filter((url): url is string => typeof url === "string");
	}

	const single = getUrlFromUploadValue(value);
	return single ? [single] : [];
}

function getFirstUploadUrl(value: unknown): string {
	return getUploadUrls(value)[0] ?? "";
}

function toTimestampDate(value: unknown): Date | null {
	if (!value) {
		return null;
	}

	if (value instanceof Date && !Number.isNaN(value.getTime())) {
		return value;
	}

	if (typeof value === "string") {
		const parsed = new Date(value);
		if (!Number.isNaN(parsed.getTime())) {
			return parsed;
		}
	}

	return null;
}

function toMinutes(value: string): number | null {
	const parts = value.split(":");
	if (parts.length < 2) {
		return null;
	}

	const hour = Number(parts[0]);
	const minute = Number(parts[1]);
	if (!Number.isInteger(hour) || !Number.isInteger(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
		return null;
	}

	return hour * 60 + minute;
}

function normalizeWeekday(value: string): "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun" | null {
	const normalized = value.trim().toLowerCase();
	return WEEKDAY_MAP[normalized] ?? null;
}

function slugifyUsername(value: string): string {
	const slug = value
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");

	return slug || "osteopath";
}

export async function resolveUniqueUsername(
	database: DatabaseExecutor,
	baseValue: string,
	existingProviderId?: string,
): Promise<string> {
	const base = slugifyUsername(baseValue);
	let candidate = base;
	let counter = 1;

	while (true) {
		const [existing, reserved] = await Promise.all([
			database.query.serviceProviderTable.findFirst({
				where: eq(serviceProviderTable.username, candidate),
			}),
			serviceSlugExists(candidate),
		]);

		if (!reserved && (!existing || existing.id === existingProviderId)) {
			return candidate;
		}

		counter += 1;
		candidate = `${base}-${counter}`;
	}
}

function resolveWeeklyHours(payload: OnboardingFieldsPayload) {
	const weekly = resolveWeeklyAvailability(payload) || {};
	const weeklyHours: Array<{ weekday: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun"; startTime: string; endTime: string }> = [];

	for (const [day, ranges] of Object.entries(weekly)) {
		const weekday = normalizeWeekday(day);
		if (!weekday || !Array.isArray(ranges)) {
			continue;
		}

		for (const range of ranges) {
			const startTime = String(range?.startTime ?? "").trim();
			const endTime = String(range?.endTime ?? "").trim();
			if (!startTime || !endTime) {
				throw new Error(`Availability for ${day} must include a start and end time.`);
			}

			const startMinutes = toMinutes(startTime);
			const endMinutes = toMinutes(endTime);
			if (startMinutes === null || endMinutes === null || startMinutes >= endMinutes) {
				throw new Error(`Availability for ${day} must have a valid end time after its start time.`);
			}
			weeklyHours.push({ weekday, startTime, endTime });
		}
	}

	return weeklyHours;
}

function deriveWorkingHoursSummary(
	weeklyHours: Array<{ weekday: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun"; startTime: string; endTime: string }>,
) {
	const workingDays = Array.from(new Set(weeklyHours.map((slot) => slot.weekday)));

	let opensAt = "09:00";
	let closesAt = "17:00";
	let minStart = Number.POSITIVE_INFINITY;
	let maxEnd = Number.NEGATIVE_INFINITY;

	for (const slot of weeklyHours) {
		const startMinutes = toMinutes(slot.startTime);
		const endMinutes = toMinutes(slot.endTime);

		if (startMinutes !== null && startMinutes < minStart) {
			minStart = startMinutes;
			opensAt = slot.startTime;
		}

		if (endMinutes !== null && endMinutes > maxEnd) {
			maxEnd = endMinutes;
			closesAt = slot.endTime;
		}
	}

	return { workingDays, opensAt, closesAt };
}

function resolveWeeklyAvailability(payload: OnboardingFieldsPayload) {
	if (payload.availabilityMode === "simple") {
		const opensAt = payload.simpleAvailability?.opensAt;
		const closesAt = payload.simpleAvailability?.closesAt;
		const openDays = Array.isArray(payload.simpleAvailability?.workingDays)
			? payload.simpleAvailability.workingDays
			: [];

		if (!opensAt || !closesAt) {
			return {};
		}

		return openDays.reduce<Record<string, Array<{ startTime: string; endTime: string }>>>((acc, day) => {
			if (typeof day !== "string" || !day.trim()) {
				return acc;
			}

			acc[day] = [{ startTime: opensAt, endTime: closesAt }];
			return acc;
		}, {});
	}

	return payload.weekly;
}

async function requireUser(headers: Headers) {
	const session = await auth.api.getSession({ headers });
	if (!session?.user?.id) {
		throw new Error("Please sign in to continue.");
	}

	return {
		id: session.user.id,
		email: session.user.email
	};
}

async function resolveService(serviceSlug: string) {
	const service = await db.query.serviceTable.findFirst({
		where: eq(serviceTable.slug, serviceSlug)
	});

	if (!service) {
		throw new Error("This service is not configured.");
	}

	return service;
}

/** What the onboarding page needs to render a Service's form. */
export async function getOnboardingFormConfig(serviceSlug: string) {
	const service = await resolveService(serviceSlug);
	return {
		serviceName: service.name,
		overrides: normalizeOverrides(service.onboardingFieldOverrides),
	};
}

/**
 * The User's most recent approved Service provider profile in a Service
 * OTHER than `excludeServiceId` — used to prefill a new application's
 * contact/location fields when applying to a second (or further) Service.
 * Form-UX convenience only; it never shortcuts review.
 */
export async function findOtherApprovedProviderProfile(userId: string, excludeServiceId: string) {
	const providers = await db.query.serviceProviderTable.findMany({
		where: eq(serviceProviderTable.userId, userId),
		orderBy: desc(serviceProviderTable.createdAt),
		columns: {
			id: true,
			serviceId: true,
			supportEmail: true,
			supportPhone: true,
			whatsappNumber: true,
			street: true,
			city: true,
			state: true,
			postalCode: true,
			country: true,
			placeName: true,
		},
	});

	return providers.find((provider) => provider.serviceId !== excludeServiceId) ?? null;
}

/**
 * Prefill for a new onboarding application's contact/location fields, from
 * the signed-in User's approved Service provider profile in a DIFFERENT
 * Service (if any). Form-UX convenience only — every field stays fully
 * editable and this never shortcuts review. Returns all-null when the User
 * isn't signed in yet (the onboarding form supports signing up inline while
 * submitting) or has no other approved profile.
 */
export async function getOnboardingPrefill(headers: Headers, serviceSlug: string): Promise<OnboardingPrefillResponse> {
	const empty: OnboardingPrefillResponse = {
		fullName: null,
		email: null,
		supportPhone: null,
		whatsappNumber: null,
		supportEmail: null,
		placeName: null,
		address: null,
	};

	const session = await auth.api.getSession({ headers });
	if (!session?.user?.id) {
		return empty;
	}

	const service = await resolveService(serviceSlug);
	const otherProvider = await findOtherApprovedProviderProfile(session.user.id, service.id);

	if (!otherProvider) {
		return { ...empty, fullName: session.user.name ?? null, email: session.user.email ?? null };
	}

	return {
		fullName: session.user.name ?? null,
		email: session.user.email ?? null,
		supportPhone: otherProvider.supportPhone,
		whatsappNumber: otherProvider.whatsappNumber,
		supportEmail: otherProvider.supportEmail,
		placeName: otherProvider.placeName,
		address: {
			street: otherProvider.street,
			city: otherProvider.city,
			state: otherProvider.state,
			postalCode: otherProvider.postalCode,
			country: otherProvider.country,
		},
	};
}

/** Builds a per-weekday list of hour ranges from an already-resolved
 * `weeklyAvailability` map (the shape stored on both `userApplicationTable`
 * and used to derive `serviceProviderTable`'s working-hours summary).
 * Unlike `resolveWeeklyHours` below, this never throws — the data it reads
 * was already validated once, at submission time. */
function weeklyHoursFromAvailability(
	weekly: Record<string, Array<{ startTime: string; endTime: string }>> | null | undefined,
) {
	const weeklyHours: Array<{ weekday: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun"; startTime: string; endTime: string }> = [];

	for (const [day, ranges] of Object.entries(weekly ?? {})) {
		const weekday = normalizeWeekday(day);
		if (!weekday || !Array.isArray(ranges)) {
			continue;
		}

		for (const range of ranges) {
			const startTime = String(range?.startTime ?? "").trim();
			const endTime = String(range?.endTime ?? "").trim();
			if (!startTime || !endTime) {
				continue;
			}
			weeklyHours.push({ weekday, startTime, endTime });
		}
	}

	return weeklyHours;
}

type ProviderProfileInput = {
	userId: string;
	serviceId: string;
	username: string;
	description?: string | null;
	careerStatus?: string | null;
	studentStage?: string | null;
	professionalRole?: string | null;
	practiceContext?: string | null;
	practiceModel?: string | null;
	primarySpecialization?: string | null;
	patientGroups?: string[] | null;
	profilePhotoUrl?: string | null;
	placeName?: string | null;
	street: string;
	city: string;
	state: string;
	postalCode?: string | null;
	country?: string | null;
	supportPhone: string;
	whatsappNumber?: string | null;
	supportEmail: string;
	yearsOfExperience: number;
	bookingLink?: string | null;
	googleMapLink?: string | null;
	timezone?: string | null;
	bufferBeforeMinutes: number;
	bufferAfterMinutes: number;
	weeklyAvailability: Record<string, Array<{ startTime: string; endTime: string }>>;
	socialLinks: Array<{ platform: string; url: string }>;
	testimonials: Array<{ patientName: string; message?: string | null; patientPhotoUrl?: string | null }>;
	videoTestimonials: Array<{ patientName: string; videoUrl?: string | null }>;
	credentials: Array<{
		title: string;
		description?: string | null;
		issuerName: string;
		issuerUrl?: string | null;
		validFrom?: string | null;
		validUntil?: string | null;
		evidenceUrl?: string | null;
		isPublic: boolean;
	}>;
	servicesOffered: Array<{
		name: string;
		description?: string | null;
		currency: string;
		price: number | string;
		duration: number | string;
	}>;
};

/**
 * Creates the `service_provider` row (and every related row — offerings,
 * primary location, credentials, testimonials, weekly hours, social links)
 * for an already-decided application, plus the Osteopathy-team membership
 * and `service_provider` role bump every provider needs.
 *
 * Shared by both onboarding paths: called immediately on submission for an
 * `auto_approve` Service, and called by the platform-admin approval flow
 * (`src/features/admin/services/applications.server.ts`) once a `manual`
 * Service's pending application is approved.
 */
export async function createServiceProviderProfile(
	tx: DatabaseExecutor,
	input: ProviderProfileInput,
): Promise<string> {
	const weeklyHours = weeklyHoursFromAvailability(input.weeklyAvailability);
	const { workingDays, opensAt, closesAt } = deriveWorkingHoursSummary(weeklyHours);

	const providerValues: typeof serviceProviderTable.$inferInsert = {
		userId: input.userId,
		serviceId: input.serviceId,
		username: input.username,
		visibilityType: "public",
		description: input.description ?? undefined,
		careerStatus: input.careerStatus as ProviderCareerStatus | undefined,
		studentStage: input.studentStage as ProviderStudentStage | undefined,
		professionalRole: input.professionalRole as ProviderProfessionalRole | undefined,
		practiceContext: input.practiceContext ?? undefined,
		practiceModel: input.practiceModel as ProviderPracticeModel | undefined,
		primarySpecialization: input.primarySpecialization ?? undefined,
		patientGroups: input.patientGroups ?? [],
		placeName: input.placeName ?? undefined,
		street: input.street,
		city: input.city,
		state: input.state,
		postalCode: input.postalCode ?? undefined,
		country: input.country || "India",
		supportPhone: input.supportPhone,
		whatsappNumber: input.whatsappNumber?.trim() || input.supportPhone?.trim() || null,
		// New providers are told about bookings on WhatsApp, and bookings are always recorded on the platform.
		bookingDeliveryMode: "platform",
		notifyVia: (input.whatsappNumber?.trim() || input.supportPhone?.trim()) ? ("whatsapp" as const) : ("none" as const),
		supportEmail: input.supportEmail,
		profilePhotoUrl: input.profilePhotoUrl ?? undefined,
		yearsOfExperience: input.yearsOfExperience,
		bookingLink: input.bookingLink ?? undefined,
		googleMapLink: input.googleMapLink ?? undefined,
		// Payment opt-in is deliberately a post-onboarding provider decision.
		bookingPaymentMode: "none",
		isPaymentCollectionEnabled: false,
		timezone: input.timezone || DEFAULT_TIME_ZONE,
		bufferBeforeMinutes: input.bufferBeforeMinutes,
		bufferAfterMinutes: input.bufferAfterMinutes,
		opensAt,
		closesAt,
		workingDays: workingDays.length > 0 ? workingDays : ["Mon", "Tue", "Wed", "Thu", "Fri"],
		status: "active" as const,
	};

	const [provider] = await tx
		.insert(serviceProviderTable)
		.values(providerValues)
		.returning({ id: serviceProviderTable.id });

	if (!provider) {
		throw new Error("Unable to create the service provider profile.");
	}

	// Auto-join the Service's community room the instant the provider row is
	// created — same transaction, both onboarding paths (auto_approve here,
	// and the admin-approval path in
	// src/features/admin/services/applications.server.ts, which also calls
	// this function). Both callers already guard against calling this twice
	// for the same userId+serviceId pair (an "already has a provider
	// profile" check runs before either call), so a plain insert is safe —
	// no existing membership row can be present to conflict with.
	await tx.insert(serviceCommunityMembershipTable).values({ serviceId: input.serviceId, userId: input.userId, status: "active" });

	const service = await tx.query.serviceTable.findFirst({ where: eq(serviceTable.id, input.serviceId) });
	if (!service) throw new Error("Service not found.");

	const offerings = buildOnboardingOfferings(
		provider.id,
		input.servicesOffered.map((offering) => ({ ...offering, description: offering.description ?? undefined })),
		resolveDefaultOffering(service),
	);

	const [primaryLocation] = await tx
		.insert(serviceProviderPracticeLocationTable)
		.values({
			serviceProviderId: provider.id,
			name: input.placeName?.trim() || "Primary location",
			street: input.street,
			city: input.city,
			state: input.state,
			postalCode: input.postalCode || null,
			country: input.country || "India",
			supportPhone: input.supportPhone,
			googleMapLink: input.googleMapLink || null,
			isPrimary: true,
		})
		.returning({ id: serviceProviderPracticeLocationTable.id });

	if (!primaryLocation) {
		throw new Error("Unable to create the primary Practice location.");
	}

	const insertedOfferings = await tx
		.insert(serviceProviderOfferingTable)
		.values(offerings)
		.returning({ id: serviceProviderOfferingTable.id });

	if (insertedOfferings.length > 0) {
		await tx.insert(serviceProviderLocationOfferingTable).values(
			insertedOfferings.map(({ id: offeringId }) => ({
				locationId: primaryLocation.id,
				offeringId,
			})),
		);
	}

	const credentials = input.credentials.map((credential, index) => ({
		serviceProviderId: provider.id,
		title: credential.title,
		description: credential.description ?? null,
		issuerName: credential.issuerName,
		issuerUrl: credential.issuerUrl ?? null,
		validFrom: toTimestampDate(credential.validFrom),
		validUntil: toTimestampDate(credential.validUntil),
		evidenceUrl: credential.evidenceUrl ?? "",
		isPublic: Boolean(credential.isPublic),
		sortOrder: index,
	}));

	if (credentials.length > 0) {
		await tx.insert(serviceProviderCredentialTable).values(credentials);
	}

	const textTestimonials = input.testimonials.map((testimonial, index) => ({
		serviceProviderId: provider.id,
		kind: "text" as const,
		patientName: testimonial.patientName,
		patientPhoto: testimonial.patientPhotoUrl || null,
		message: testimonial.message || null,
		videoUrl: null,
		sortOrder: index,
	}));

	const videoTestimonials = input.videoTestimonials.map((testimonial, index) => ({
		serviceProviderId: provider.id,
		kind: "video" as const,
		patientName: testimonial.patientName,
		patientPhoto: null,
		message: null,
		videoUrl: testimonial.videoUrl || null,
		sortOrder: textTestimonials.length + index,
	}));

	const testimonials = [...textTestimonials, ...videoTestimonials];
	if (testimonials.length > 0) {
		await tx.insert(serviceProviderTestimonialTable).values(testimonials);
	}

	const socialLinks = input.socialLinks.map((link, index) => ({
		serviceProviderId: provider.id,
		platform: link.platform,
		url: link.url,
		sortOrder: index,
	}));

	if (socialLinks.length > 0) {
		await tx.insert(serviceProviderSocialLinkTable).values(socialLinks);
	}

	if (weeklyHours.length > 0) {
		await tx.insert(serviceProviderWeeklyHoursTable).values(
			weeklyHours.map((slot) => ({
				serviceProviderId: provider.id,
				locationId: primaryLocation.id,
				weekday: slot.weekday,
				startTime: slot.startTime,
				endTime: slot.endTime,
			})),
		);
	}

	await assignUserToServiceTeam(tx, input.userId, input.serviceId);

	await tx.update(userTable).set({ role: "service_provider" }).where(eq(userTable.id, input.userId));

	return provider.id;
}

/**
 * Adds the User to their new provider Service's organization/team — the same
 * org+team pair `createService` (src/features/admin/services/server.ts)
 * provisions for every Service, osteopathy included, not just osteopathy's.
 *
 * This used to look up the team by `name === "Osteopathy"` within the
 * Service's organization, which only ever matched osteopathy's own
 * hardcoded-named team (see `scripts/seed-default.ts`). Every other Service
 * created via `createService` gets a team named after itself (e.g.
 * "Photography"), so that name filter silently threw "Osteopathy team is not
 * configured." for any second Service's onboarding — a real integration gap
 * caught while verifying ticket 06's walkthrough, not by any single ticket's
 * own (fully mocked) tests. Each Service's organization has exactly one team
 * (provisioned once, at Service creation) — this is a 1:1 org->team model,
 * not a multi-team org — so looking it up by `organizationId` alone is the
 * correct fix.
 */
async function assignUserToServiceTeam(
	database: DatabaseExecutor,
	userId: string,
	serviceId: string,
) {
	const service = await database.query.serviceTable.findFirst({
		where: eq(serviceTable.id, serviceId),
		columns: { organizationId: true },
	});

	if (!service?.organizationId) {
		throw new Error("This Service's organization is not configured.");
	}

	const team = await database.query.organizationTeamTable.findFirst({
		where: eq(organizationTeamTable.organizationId, service.organizationId),
	});

	if (!team) {
		throw new Error("This Service's team is not configured.");
	}

	const membership = await database.query.organizationMemberTable.findFirst({
		where: and(
			eq(organizationMemberTable.organizationId, service.organizationId),
			eq(organizationMemberTable.userId, userId),
		),
	});

	if (!membership) {
		await database.insert(organizationMemberTable).values({
			organizationId: service.organizationId,
			userId,
			role: "member",
			createdAt: new Date(),
		});
	}

	const teamMembership = await database.query.organizationTeamMemberTable.findFirst({
		where: and(
			eq(organizationTeamMemberTable.teamId, team.id),
			eq(organizationTeamMemberTable.userId, userId),
		),
	});

	if (!teamMembership) {
		await database.insert(organizationTeamMemberTable).values({
			teamId: team.id,
			userId,
			createdAt: new Date(),
		});
	}
}

export async function getOnboardingStatus(headers: Headers, serviceSlug: string): Promise<OnboardingStatusResponse> {
	const user = await requireUser(headers);
	const service = await resolveService(serviceSlug);

	const [application, serviceProvider] = await Promise.all([
		db.query.userApplicationTable.findFirst({
			where: and(
				eq(userApplicationTable.userId, user.id),
				eq(userApplicationTable.serviceId, service.id)
			),
			orderBy: desc(userApplicationTable.createdAt)
		}),
		db.query.serviceProviderTable.findFirst({
			where: and(
				eq(serviceProviderTable.userId, user.id),
				eq(serviceProviderTable.serviceId, service.id)
			),
		}),
	]);

	return {
		userId: user.id,
		hasApplication: Boolean(application),
		serviceProvider: serviceProvider
			? {
				id: serviceProvider.id,
				username: serviceProvider.username,
				status: serviceProvider.status,
			}
			: null,
		application: application
			? {
				id: application.id,
				status: application.status,
				reviewNotes: application.reviewNotes,
				reviewedAt: application.reviewedAt
					? application.reviewedAt.getTime()
					: null,
				createdAt: application.createdAt.getTime()
			}
			: null
	};
}

export async function submitOnboardingApplication(
	headers: Headers,
	rawPayload: unknown,
): Promise<SubmitOnboardingResponse> {
	const user = await requireUser(headers);
	// The Service slug travels inside the submission (hidden `service` field), but
	// the rest of the payload can only be validated once we know this Service's
	// hidden-field configuration — so resolve the Service from the raw value first.
	const rawService = (rawPayload as { service?: unknown } | null)?.service;
	const service = await resolveService(typeof rawService === "string" ? rawService : "");
	// Onboarding is only open while the Service is actively accepting new
	// providers. `draft` never had onboarding open in the first place;
	// `retired`/`deactivated` explicitly close it per the admin lifecycle
	// (see `src/features/admin/services/lifecycle.ts` and the status-comment
	// on `serviceStatuses` in `#/db/schema/service/index.ts`) while leaving
	// every already-approved provider under the Service untouched. This was
	// previously unchecked here — `resolveService` only verified the slug
	// existed, not the Service's status — so a retired or deactivated
	// Service kept silently accepting brand-new applications. Caught while
	// verifying ticket 06's walkthrough (retire/deactivate step) and fixed
	// here rather than deferred.
	if (service.status !== "active") {
		throw new Error(`${service.name} is not currently accepting new applications.`);
	}
	const payload = await parseOnboardingPayload(rawPayload, normalizeOverrides(service.onboardingFieldOverrides));
	// An application always belongs to the signed-in account, so the email typed
	// into the form has to be that account's — otherwise someone signed in as A
	// could file an application "for" B's address and it would land on A's
	// account. Reported as a field error on `email` so the form points at it.
	if (payload.email.trim().toLowerCase() !== user.email.trim().toLowerCase()) {
		throw new Error(
			JSON.stringify([
				{
					path: ["email"],
					message: `You're signed in as ${user.email}, and this application would be filed under that account. Use that email address, or sign out to apply with ${payload.email.trim()}.`,
				},
			]),
		);
	}
	const weeklyAvailability = resolveWeeklyAvailability(payload);
	// Validates availability ranges up front (throws on a bad range) — the
	// resulting list is recomputed from the stored `weeklyAvailability` by
	// `createServiceProviderProfile` below rather than threaded through here.
	void resolveWeeklyHours(payload);

	return db.transaction(async (tx) => {

	const existing = await tx.query.userApplicationTable.findFirst({
		where: and(
			eq(userApplicationTable.userId, user.id),
			eq(userApplicationTable.serviceId, service.id)
		),
		orderBy: desc(userApplicationTable.createdAt),
	});

	if (existing) {
		throw new Error(`You have already completed onboarding for ${service.name}.`);
	}

	const existingProvider = await tx.query.serviceProviderTable.findFirst({
		where: and(
			eq(serviceProviderTable.userId, user.id),
			eq(serviceProviderTable.serviceId, service.id)
		),
	});

	if (existingProvider) {
		throw new Error(`You already have a ${service.name} provider profile.`);
	}

	const usernameSeed = String(payload.fullName || payload.email || user.email || "provider");
	const username = await resolveUniqueUsername(tx, usernameSeed);
	const isAutoApprove = service.applicationReviewMode === "auto_approve";

	const socialLinks = (payload.socialLinks ?? []).map((link) => ({
		platform: link.platform,
		url: link.url
	}));
	const testimonials = (payload.testimonials ?? []).map((testimonial) => ({
		patientName: testimonial.patientName,
		message: testimonial.message,
		patientPhotoUrl: getFirstUploadUrl(testimonial.patientPhoto)
	}));
	const videoTestimonials = (payload.videoTestimonials ?? []).map((testimonial) => ({
		patientName: testimonial.patientName,
		videoUrl: getFirstUploadUrl(testimonial.video)
	}));
	const credentials = (payload.credentials ?? []).map((credential) => ({
		title: credential.title,
		description: credential.description,
		issuerName: credential.issuerName,
		issuerUrl: credential.issuerUrl,
		validFrom: toIsoDate(credential.validFrom),
		validUntil: toIsoDate(credential.validUntil),
		evidenceUrl: getFirstUploadUrl(credential.evidence),
		isPublic: Boolean(credential.isPublic)
	}));
	const servicesOffered = (payload.services ?? []).map((offering) => ({
		name: offering.name,
		description: offering.description,
		currency: offering.currency,
		price: +`${offering.price}`,
		duration: +`${offering.duration}`
	}));
	const providerProfileDraft = {
		careerStatus: payload.careerStatus,
		studentStage: payload.studentStage,
		professionalRole: payload.professionalRole,
		practiceContext: payload.practiceContext,
		practiceModel: payload.practiceModel,
		primarySpecialization: payload.primarySpecialization,
		patientGroups: payload.patientGroups ?? [],
		profilePhotoUrl: getFirstUploadUrl(payload.photo),
	};

	const applicationValues = {
		userId: user.id,
		serviceId: service.id,
		fullName: payload.fullName,
		email: payload.email || user.email || "",
		phone: payload.supportPhone,
		username,
		description: payload.description,
		yearsOfExperience: +`${payload.yearsOfExperience}`,
		clinicName: payload.placeName,
		clinicStreet: payload.address.street,
		clinicCity: payload.address.city,
		clinicState: payload.address.state,
		clinicPostalCode: payload.address.postalCode,
		clinicCountry: payload.address.country,
		supportPhone: payload.supportPhone,
		whatsappNumber: payload.whatsappNumber,
		supportEmail: payload.supportEmail,
		patientsTreated: +`${payload.patientsTreated}`,
		timezone: payload.timezone,
		bufferBeforeMinutes: +`${payload.bufferBefore}`,
		bufferAfterMinutes: +`${payload.bufferAfter}`,
		weeklyAvailability,
		socialLinks,
		testimonials,
		videoTestimonials,
		consent: true,
		credentials,
		servicesOffered,
		providerProfileDraft,
		// auto_approve: mirror the platform's pre-ticket-02 behavior exactly —
		// approve on submission and create the provider row immediately below.
		// manual: land in the review queue; an admin approval later creates
		// the provider row (see `applications.server.ts`).
		...(isAutoApprove
			? { status: "approved" as const, reviewedAt: new Date(), reviewNotes: "Auto-approved by system." }
			: { status: "pending" as const }),
	};

	const [application] = await tx
		.insert(userApplicationTable)
		.values(applicationValues)
		.returning({ id: userApplicationTable.id, status: userApplicationTable.status });

	if (!application) {
		throw new Error("Unable to create the onboarding application.");
	}

	if (isAutoApprove) {
		const providerId = await createServiceProviderProfile(tx, {
			userId: user.id,
			serviceId: service.id,
			username,
			description: payload.description,
			careerStatus: providerProfileDraft.careerStatus,
			studentStage: providerProfileDraft.studentStage,
			professionalRole: providerProfileDraft.professionalRole,
			practiceContext: providerProfileDraft.practiceContext,
			practiceModel: providerProfileDraft.practiceModel,
			primarySpecialization: providerProfileDraft.primarySpecialization,
			patientGroups: providerProfileDraft.patientGroups,
			profilePhotoUrl: providerProfileDraft.profilePhotoUrl,
			placeName: payload.placeName,
			street: payload.address.street,
			city: payload.address.city,
			state: payload.address.state,
			postalCode: payload.address.postalCode,
			country: payload.address.country || "India",
			supportPhone: payload.supportPhone,
			whatsappNumber: payload.whatsappNumber,
			supportEmail: payload.supportEmail,
			yearsOfExperience: +`${payload.yearsOfExperience}`,
			timezone: payload.timezone,
			bufferBeforeMinutes: +`${payload.bufferBefore}`,
			bufferAfterMinutes: +`${payload.bufferAfter}`,
			weeklyAvailability,
			socialLinks,
			testimonials,
			videoTestimonials,
			credentials,
			servicesOffered,
		});

		await tx
			.update(userApplicationTable)
			.set({ serviceProviderId: providerId })
			.where(eq(userApplicationTable.id, application.id));
	}

	return {
		ok: true,
		application
	};
	});
}
