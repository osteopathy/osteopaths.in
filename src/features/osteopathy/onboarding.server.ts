import { and, desc, eq } from "drizzle-orm";
import { db } from "#/db";
import { serviceTable, userApplicationTable } from "#/db/schema";
import { auth } from "#/lib/auth";
import type {
	OnboardingStatusResponse,
	SubmitOnboardingResponse
} from "./types";
import type { OnboardingFieldsPayload } from "./onboarding.form";

const OSTEOPATHY_SLUG = "osteopathy";

const BLOCKING_STATUSES = new Set(["pending", "under-review", "approved"]);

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

async function resolveServiceId() {
	const service = await db.query.serviceTable.findFirst({
		where: eq(serviceTable.slug, OSTEOPATHY_SLUG)
	});

	if (!service) {
		throw new Error("Osteopathy service is not configured.");
	}

	return service.id;
}

export async function getOnboardingStatus(headers: Headers): Promise<OnboardingStatusResponse> {
	const user = await requireUser(headers);
	const serviceId = await resolveServiceId();

	const application = await db.query.userApplicationTable.findFirst({
		where: and(
			eq(userApplicationTable.userId, user.id),
			eq(userApplicationTable.serviceId, serviceId)
		),
		orderBy: desc(userApplicationTable.createdAt)
	});

	return {
		userId: user.id,
		hasApplication: Boolean(application),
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
	payload: OnboardingFieldsPayload,
): Promise<SubmitOnboardingResponse> {
	const user = await requireUser(headers);
	const serviceId = await resolveServiceId();

	const existing = await db.query.userApplicationTable.findFirst({
		where: and(
			eq(userApplicationTable.userId, user.id),
			eq(userApplicationTable.serviceId, serviceId)
		)
	});

	if (existing && BLOCKING_STATUSES.has(existing.status)) {
		throw new Error(`Application already exists with status: ${existing.status}`);
	}

	const inserted = await db
		.insert(userApplicationTable)
		.values({
			userId: user.id,
			serviceId,
			fullName: payload.fullName,
			email: payload.email || user.email || "",
			phone: payload.supportPhone,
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
			profilePhotoUrl: getFirstUploadUrl(payload.photo),
			patientsTreated: +`${payload.patientsTreated}`,
			bookingLink: payload.bookingLink,
			googleMapLink: payload.googleMapLink,
			timezone: payload.timezone,
			bufferBeforeMinutes: +`${payload.bufferBefore}`,
			bufferAfterMinutes: +`${payload.bufferAfter}`,
			weeklyAvailability: resolveWeeklyAvailability(payload),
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
		})
		.returning({
			id: userApplicationTable.id,
			status: userApplicationTable.status
		});

	return {
		ok: true,
		application: inserted[0]
	};
}
