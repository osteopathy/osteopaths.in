import { and, desc, eq } from "drizzle-orm";
import { db } from "#/db";
import { serviceTable, userApplicationTable } from "#/db/schema";
import { auth } from "#/lib/auth";
import type {
	OnboardingStatusResponse,
	SubmitOnboardingInput,
	SubmitOnboardingResponse
} from "./types";

const OSTEOPATHY_SLUG = "osteopathy";

const BLOCKING_STATUSES = new Set(["pending", "under-review", "approved"]);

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
	payload: SubmitOnboardingInput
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
			yearsOfExperience: payload.yearsOfExperience,
			clinicName: payload.placeName,
			clinicStreet: payload.address.street,
			clinicCity: payload.address.city,
			clinicState: payload.address.state,
			clinicPostalCode: payload.address.postalCode,
			clinicCountry: payload.address.country,
			supportPhone: payload.supportPhone,
			whatsappNumber: payload.whatsappNumber,
			supportEmail: payload.supportEmail,
			consent: true,
			credentials: [],
			servicesOffered: (payload.services ?? []).map((service) => ({
				name: service.name,
				description: service.description
			}))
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
