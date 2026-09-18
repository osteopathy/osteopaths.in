import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "#/db";
import { serviceProviderTable, serviceTable, userApplicationTable, userTable } from "#/db/schema";
import type { UserApplication } from "#/db/schema";
import { createServiceProviderProfile } from "#/features/osteopathy/onboarding.server";
import { requireAdmin } from "../access.server";

export type AdminApplicationRow = Pick<
	UserApplication,
	| "id"
	| "serviceId"
	| "userId"
	| "fullName"
	| "email"
	| "phone"
	| "username"
	| "description"
	| "yearsOfExperience"
	| "clinicName"
	| "clinicCity"
	| "clinicState"
	| "clinicCountry"
	| "supportPhone"
	| "supportEmail"
	| "credentials"
	| "servicesOffered"
	| "status"
	| "reviewNotes"
	| "reviewedAt"
	| "reviewedBy"
	| "serviceProviderId"
	| "createdAt"
> & {
	applicantName: string | null;
	applicantEmail: string | null;
};

/**
 * Lists a Service's onboarding applications for the platform-admin review
 * queue on that Service's own detail page. Defaults to just the `pending`
 * queue (what an admin needs to act on) — pass `statuses` to widen it.
 */
export async function listServiceApplications(
	headers: Headers,
	serviceId: string,
	statuses: UserApplication["status"][] = ["pending"],
): Promise<AdminApplicationRow[]> {
	await requireAdmin(headers);

	const rows = await db
		.select({
			id: userApplicationTable.id,
			serviceId: userApplicationTable.serviceId,
			userId: userApplicationTable.userId,
			fullName: userApplicationTable.fullName,
			email: userApplicationTable.email,
			phone: userApplicationTable.phone,
			username: userApplicationTable.username,
			description: userApplicationTable.description,
			yearsOfExperience: userApplicationTable.yearsOfExperience,
			clinicName: userApplicationTable.clinicName,
			clinicCity: userApplicationTable.clinicCity,
			clinicState: userApplicationTable.clinicState,
			clinicCountry: userApplicationTable.clinicCountry,
			supportPhone: userApplicationTable.supportPhone,
			supportEmail: userApplicationTable.supportEmail,
			credentials: userApplicationTable.credentials,
			servicesOffered: userApplicationTable.servicesOffered,
			status: userApplicationTable.status,
			reviewNotes: userApplicationTable.reviewNotes,
			reviewedAt: userApplicationTable.reviewedAt,
			reviewedBy: userApplicationTable.reviewedBy,
			serviceProviderId: userApplicationTable.serviceProviderId,
			createdAt: userApplicationTable.createdAt,
			applicantName: userTable.name,
			applicantEmail: userTable.email,
		})
		.from(userApplicationTable)
		.leftJoin(userTable, eq(userTable.id, userApplicationTable.userId))
		.where(and(eq(userApplicationTable.serviceId, serviceId), inArray(userApplicationTable.status, statuses)))
		.orderBy(desc(userApplicationTable.createdAt));

	return rows;
}

async function loadApplicationOrThrow(executor: Pick<typeof db, "query">, applicationId: string) {
	const application = await executor.query.userApplicationTable.findFirst({
		where: eq(userApplicationTable.id, applicationId),
	});
	if (!application) {
		throw new Error("Application not found.");
	}
	return application;
}

export async function approveApplication(
	headers: Headers,
	data: { applicationId: string; reviewNotes?: string },
) {
	const admin = await requireAdmin(headers);

	return db.transaction(async (tx) => {
		const application = await loadApplicationOrThrow(tx, data.applicationId);

		if (application.status !== "pending" && application.status !== "under-review") {
			throw new Error(`This application is already ${application.status} and can't be approved again.`);
		}

		const service = await tx.query.serviceTable.findFirst({ where: eq(serviceTable.id, application.serviceId) });
		if (!service) {
			throw new Error("Service not found.");
		}

		const existingProvider = await tx.query.serviceProviderTable.findFirst({
			where: and(
				eq(serviceProviderTable.userId, application.userId),
				eq(serviceProviderTable.serviceId, application.serviceId),
			),
		});
		if (existingProvider) {
			throw new Error(`This User already has a ${service.name} provider profile.`);
		}

		if (!application.username) {
			throw new Error("This application has no reserved username to onboard with.");
		}

		const draft = application.providerProfileDraft ?? {};

		const providerId = await createServiceProviderProfile(tx, {
			userId: application.userId,
			serviceId: application.serviceId,
			username: application.username,
			description: application.description,
			careerStatus: draft.careerStatus,
			studentStage: draft.studentStage,
			professionalRole: draft.professionalRole,
			practiceContext: draft.practiceContext,
			practiceModel: draft.practiceModel,
			primarySpecialization: draft.primarySpecialization,
			patientGroups: draft.patientGroups,
			profilePhotoUrl: draft.profilePhotoUrl,
			placeName: application.clinicName,
			street: application.clinicStreet ?? "",
			city: application.clinicCity ?? "",
			state: application.clinicState ?? "",
			postalCode: application.clinicPostalCode,
			country: application.clinicCountry || "India",
			supportPhone: application.supportPhone || application.phone,
			whatsappNumber: application.whatsappNumber,
			supportEmail: application.supportEmail || application.email,
			yearsOfExperience: application.yearsOfExperience ?? 0,
			bookingLink: application.bookingLink,
			googleMapLink: application.googleMapLink,
			timezone: application.timezone,
			bufferBeforeMinutes: application.bufferBeforeMinutes ?? 0,
			bufferAfterMinutes: application.bufferAfterMinutes ?? 0,
			weeklyAvailability: application.weeklyAvailability,
			socialLinks: application.socialLinks,
			testimonials: application.testimonials,
			videoTestimonials: application.videoTestimonials,
			credentials: application.credentials,
			servicesOffered: application.servicesOffered,
		});

		const [updated] = await tx
			.update(userApplicationTable)
			.set({
				status: "approved",
				reviewedAt: new Date(),
				reviewedBy: admin.id,
				reviewNotes: data.reviewNotes?.trim() || "Approved by admin.",
				serviceProviderId: providerId,
			})
			.where(eq(userApplicationTable.id, application.id))
			.returning();

		return updated;
	});
}

export async function rejectApplication(
	headers: Headers,
	data: { applicationId: string; reviewNotes: string },
) {
	const admin = await requireAdmin(headers);

	return db.transaction(async (tx) => {
		const application = await loadApplicationOrThrow(tx, data.applicationId);

		if (application.status !== "pending" && application.status !== "under-review") {
			throw new Error(`This application is already ${application.status} and can't be rejected.`);
		}

		const [updated] = await tx
			.update(userApplicationTable)
			.set({
				status: "rejected",
				reviewedAt: new Date(),
				reviewedBy: admin.id,
				reviewNotes: data.reviewNotes.trim(),
			})
			.where(eq(userApplicationTable.id, application.id))
			.returning();

		return updated;
	});
}
