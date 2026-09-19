import { and, desc, eq } from "drizzle-orm";
import { db } from "#/db";
import {
	organizationMemberTable,
	organizationTeamMemberTable,
	organizationTeamTable,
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
import type {
	OnboardingStatusResponse,
	SubmitOnboardingResponse,
	ProviderCareerStatus,
	ProviderStudentStage,
	ProviderProfessionalRole,
	ProviderPracticeContext,
	ProviderPracticeModel,
} from "./types";
import type { OnboardingFieldsPayload } from "./onboarding.form";
import { normalizeOverrides, parseOnboardingPayload } from "./onboarding-overrides";
import { buildOnboardingOfferings } from "./onboarding-offerings";

const OSTEOPATHY_SLUG = "osteopathy";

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

async function resolveUniqueUsername(
	database: DatabaseExecutor,
	baseValue: string,
	existingProviderId?: string,
): Promise<string> {
	const base = slugifyUsername(baseValue);
	let candidate = base;
	let counter = 1;

	while (true) {
		const existing = await database.query.serviceProviderTable.findFirst({
			where: eq(serviceProviderTable.username, candidate),
		});

		if (!existing || existing.id === existingProviderId) {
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

async function resolveService() {
	const service = await db.query.serviceTable.findFirst({
		where: eq(serviceTable.slug, OSTEOPATHY_SLUG)
	});

	if (!service) {
		throw new Error("Osteopathy service is not configured.");
	}

	return service;
}

async function resolveServiceId() {
	return (await resolveService()).id;
}

/** What the onboarding page needs to render this Service's form. */
export async function getOnboardingFormConfig() {
	const service = await resolveService();
	return {
		serviceName: service.name,
		overrides: normalizeOverrides(service.onboardingFieldOverrides),
	};
}

async function assignUserToOsteopathyTeam(
	database: DatabaseExecutor,
	userId: string,
	serviceId: string,
) {
	const service = await database.query.serviceTable.findFirst({
		where: eq(serviceTable.id, serviceId),
		columns: { organizationId: true },
	});

	if (!service?.organizationId) {
		throw new Error("Osteopathy organization is not configured.");
	}

	const team = await database.query.organizationTeamTable.findFirst({
		where: and(
			eq(organizationTeamTable.organizationId, service.organizationId),
			eq(organizationTeamTable.name, "Osteopathy"),
		),
	});

	if (!team) {
		throw new Error("Osteopathy team is not configured.");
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

export async function getOnboardingStatus(headers: Headers): Promise<OnboardingStatusResponse> {
	const user = await requireUser(headers);
	const serviceId = await resolveServiceId();

	const [application, serviceProvider] = await Promise.all([
		db.query.userApplicationTable.findFirst({
			where: and(
				eq(userApplicationTable.userId, user.id),
				eq(userApplicationTable.serviceId, serviceId)
			),
			orderBy: desc(userApplicationTable.createdAt)
		}),
		db.query.serviceProviderTable.findFirst({
			where: and(
				eq(serviceProviderTable.userId, user.id),
				eq(serviceProviderTable.serviceId, serviceId)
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
	const service = await resolveService();
	const serviceId = service.id;
	const payload = await parseOnboardingPayload(rawPayload, normalizeOverrides(service.onboardingFieldOverrides));
	const weeklyAvailability = resolveWeeklyAvailability(payload);
	const weeklyHours = resolveWeeklyHours(payload);
	const { workingDays, opensAt, closesAt } = deriveWorkingHoursSummary(weeklyHours);

	return db.transaction(async (tx) => {

	const existing = await tx.query.userApplicationTable.findFirst({
		where: and(
			eq(userApplicationTable.userId, user.id),
			eq(userApplicationTable.serviceId, serviceId)
		),
		orderBy: desc(userApplicationTable.createdAt),
	});

	if (existing) {
		throw new Error("You have already completed onboarding for this service.");
	}

	const existingProvider = await tx.query.serviceProviderTable.findFirst({
		where: and(
			eq(serviceProviderTable.userId, user.id),
			eq(serviceProviderTable.serviceId, serviceId)
		),
	});

	const usernameSeed = String(payload.fullName || payload.email || user.email || "provider");
	if (existingProvider) {
		throw new Error("You already have a provider profile for this service.");
	}

	const username = await resolveUniqueUsername(tx, usernameSeed);

	const applicationValues = {
		userId: user.id,
		serviceId,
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
		bookingLink: payload.bookingLink,
		googleMapLink: payload.googleMapLink,
		timezone: payload.timezone,
		bufferBeforeMinutes: +`${payload.bufferBefore}`,
		bufferAfterMinutes: +`${payload.bufferAfter}`,
		weeklyAvailability,
		socialLinks: (payload.socialLinks ?? []).map((link) => ({
			platform: link.platform,
			url: link.url
		})),
		testimonials: (payload.testimonials ?? []).map((testimonial) => ({
			patientName: testimonial.patientName,
			message: testimonial.message,
			patientPhotoUrl: getFirstUploadUrl(testimonial.patientPhoto)
		})),
		videoTestimonials: (payload.videoTestimonials ?? []).map((testimonial) => ({
			patientName: testimonial.patientName,
			videoUrl: getFirstUploadUrl(testimonial.video)
		})),
		consent: true,
		credentials: (payload.credentials ?? []).map((credential) => ({
			title: credential.title,
			description: credential.description,
			issuerName: credential.issuerName,
			issuerUrl: credential.issuerUrl,
			validFrom: toIsoDate(credential.validFrom),
			validUntil: toIsoDate(credential.validUntil),
			evidenceUrl: getFirstUploadUrl(credential.evidence),
			isPublic: Boolean(credential.isPublic)
		})),
		servicesOffered: (payload.services ?? []).map((service) => ({
			name: service.name,
			description: service.description,
			currency: service.currency,
			price: +`${service.price}`,
			duration: +`${service.duration}`
		})),
		status: "approved" as const,
		reviewedAt: new Date(),
		reviewNotes: "Auto-approved by system.",
	};

	const application = (
		await tx
			.insert(userApplicationTable)
			.values(applicationValues)
			.returning({ id: userApplicationTable.id, status: userApplicationTable.status })
	)[0];

	const providerValues: typeof serviceProviderTable.$inferInsert = {
		userId: user.id,
		serviceId,
		username,
		visibilityType: "public",
		description: payload.description,
		careerStatus: payload.careerStatus as ProviderCareerStatus,
		studentStage: payload.studentStage as ProviderStudentStage | undefined,
		professionalRole: payload.professionalRole as ProviderProfessionalRole,
		practiceContext: payload.practiceContext as ProviderPracticeContext | undefined,
		practiceModel: payload.practiceModel as ProviderPracticeModel | undefined,
		primarySpecialization: payload.primarySpecialization,
		patientGroups: payload.patientGroups ?? [],
		placeName: payload.placeName,
		street: payload.address.street,
		city: payload.address.city,
		state: payload.address.state,
		postalCode: payload.address.postalCode,
		country: payload.address.country || "India",
		supportPhone: payload.supportPhone,
		whatsappNumber: payload.whatsappNumber?.trim() || null,
		supportEmail: payload.supportEmail,
		profilePhotoUrl: getFirstUploadUrl(payload.photo),
		yearsOfExperience: +`${payload.yearsOfExperience}`,
		bookingLink: payload.bookingLink,
		googleMapLink: payload.googleMapLink,
		// Payment opt-in is deliberately a post-onboarding provider decision.
		bookingPaymentMode: "none",
		isPaymentCollectionEnabled: false,
		timezone: payload.timezone || "Asia/Kolkata",
		bufferBeforeMinutes: +`${payload.bufferBefore}`,
		bufferAfterMinutes: +`${payload.bufferAfter}`,
		opensAt,
		closesAt,
		workingDays: workingDays.length > 0 ? workingDays : ["Mon", "Tue", "Wed", "Thu", "Fri"],
		status: "active" as const,
	};

	const provider = (
		await tx
			.insert(serviceProviderTable)
			.values(providerValues)
			.returning({ id: serviceProviderTable.id })
	)[0];

	await tx
		.update(userApplicationTable)
		.set({ serviceProviderId: provider.id })
		.where(eq(userApplicationTable.id, application.id));

	const offerings = buildOnboardingOfferings(provider.id, payload.services ?? []);

	const [primaryLocation] = await tx
		.insert(serviceProviderPracticeLocationTable)
		.values({
			serviceProviderId: provider.id,
			name: payload.placeName?.trim() || "Primary location",
			street: payload.address.street,
			city: payload.address.city,
			state: payload.address.state,
			postalCode: payload.address.postalCode || null,
			country: payload.address.country || "India",
			supportPhone: payload.supportPhone,
			googleMapLink: payload.googleMapLink || null,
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

	const credentials = (payload.credentials ?? []).map((credential, index) => ({
		serviceProviderId: provider.id,
		title: credential.title,
		description: credential.description,
		issuerName: credential.issuerName,
		issuerUrl: credential.issuerUrl,
		validFrom: toTimestampDate(credential.validFrom),
		validUntil: toTimestampDate(credential.validUntil),
		evidenceUrl: getFirstUploadUrl(credential.evidence),
		isPublic: Boolean(credential.isPublic),
		sortOrder: index,
	}));

	if (credentials.length > 0) {
		await tx.insert(serviceProviderCredentialTable).values(credentials);
	}

	const textTestimonials = (payload.testimonials ?? []).map((testimonial, index) => ({
		serviceProviderId: provider.id,
		kind: "text" as const,
		patientName: testimonial.patientName,
		patientPhoto: getFirstUploadUrl(testimonial.patientPhoto) || null,
		message: testimonial.message || null,
		videoUrl: null,
		sortOrder: index,
	}));

	const videoTestimonials = (payload.videoTestimonials ?? []).map((testimonial, index) => ({
		serviceProviderId: provider.id,
		kind: "video" as const,
		patientName: testimonial.patientName,
		patientPhoto: null,
		message: null,
		videoUrl: getFirstUploadUrl(testimonial.video) || null,
		sortOrder: textTestimonials.length + index,
	}));

	const testimonials = [...textTestimonials, ...videoTestimonials];
	if (testimonials.length > 0) {
		await tx.insert(serviceProviderTestimonialTable).values(testimonials);
	}

	const socialLinks = (payload.socialLinks ?? []).map((link, index) => ({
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

	await assignUserToOsteopathyTeam(tx, user.id, serviceId);

	await tx
		.update(userTable)
		.set({ role: "service_provider" })
		.where(eq(userTable.id, user.id));

	return {
		ok: true,
		application
	};
	});
}
