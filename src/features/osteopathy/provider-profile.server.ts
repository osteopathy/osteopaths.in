import { asc, eq } from "drizzle-orm";
import { db } from "#/db";
import {
	serviceProviderCredentialTable,
	serviceProviderOfferingTable,
	serviceProviderSocialLinkTable,
	serviceProviderTable,
	serviceProviderTestimonialTable,
	serviceProviderWeeklyHoursTable,
} from "#/db/schema";
import { requireOsteopathyProvider } from "#/features/provider-app/provider-access.server";
import type {
	MyOsteopathProfileResponse,
	ProviderProfileSummary,
	UpdateMyOsteopathProfileInput,
	UpdateMyOsteopathProfileResponse,
	UpdateProviderProfilePhotoInput,
	UpdateProviderAvailabilityInput,
	UpdateProviderLocationInput,
	UpdateProviderBookingInput,
	ProviderWeeklyHour,
	UpdateProviderPublicDetailsInput,
	UpsertProviderCredentialInput,
} from "./types";
import { normalizeWeekday } from "./booking-domain";

function sanitizeUsername(value: string): string {
	return value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "") || "osteopath";
}

async function getProvider(providerId: string) {
	const provider = await db.query.serviceProviderTable.findFirst({
		where: eq(serviceProviderTable.id, providerId),
	});

	if (!provider) {
		throw new Error("No provider profile found. Complete onboarding first.");
	}

	return provider;
}

async function getWeeklyHours(providerId: string): Promise<ProviderWeeklyHour[]> {
	return db
		.select({
			weekday: serviceProviderWeeklyHoursTable.weekday,
			startTime: serviceProviderWeeklyHoursTable.startTime,
			endTime: serviceProviderWeeklyHoursTable.endTime,
		})
		.from(serviceProviderWeeklyHoursTable)
		.where(eq(serviceProviderWeeklyHoursTable.serviceProviderId, providerId));
}

export async function getMyOsteopathProfile(headers: Headers): Promise<MyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const provider = await getProvider(providerId);
	const weeklyHours = await getWeeklyHours(provider.id);

	const [offerings, credentials, testimonials, socialLinks] = await Promise.all([
		db
			.select({
				id: serviceProviderOfferingTable.id,
				name: serviceProviderOfferingTable.name,
				description: serviceProviderOfferingTable.description,
				durationMinutes: serviceProviderOfferingTable.durationMinutes,
				price: serviceProviderOfferingTable.price,
				currency: serviceProviderOfferingTable.currency,
			})
			.from(serviceProviderOfferingTable)
			.where(eq(serviceProviderOfferingTable.serviceProviderId, provider.id))
			.orderBy(asc(serviceProviderOfferingTable.sortOrder)),
		db
			.select({
				id: serviceProviderCredentialTable.id,
				title: serviceProviderCredentialTable.title,
				issuerName: serviceProviderCredentialTable.issuerName,
				evidenceUrl: serviceProviderCredentialTable.evidenceUrl,
				description: serviceProviderCredentialTable.description,
				issuerUrl: serviceProviderCredentialTable.issuerUrl,
				validFrom: serviceProviderCredentialTable.validFrom,
				validUntil: serviceProviderCredentialTable.validUntil,
				isPublic: serviceProviderCredentialTable.isPublic,
				sortOrder: serviceProviderCredentialTable.sortOrder,
			})
			.from(serviceProviderCredentialTable)
			.where(eq(serviceProviderCredentialTable.serviceProviderId, provider.id))
			.orderBy(asc(serviceProviderCredentialTable.sortOrder)),
		db
			.select({
				id: serviceProviderTestimonialTable.id,
				kind: serviceProviderTestimonialTable.kind,
				patientName: serviceProviderTestimonialTable.patientName,
			})
			.from(serviceProviderTestimonialTable)
			.where(eq(serviceProviderTestimonialTable.serviceProviderId, provider.id))
			.orderBy(asc(serviceProviderTestimonialTable.sortOrder)),
		db
			.select({
				id: serviceProviderSocialLinkTable.id,
				platform: serviceProviderSocialLinkTable.platform,
				url: serviceProviderSocialLinkTable.url,
			})
			.from(serviceProviderSocialLinkTable)
			.where(eq(serviceProviderSocialLinkTable.serviceProviderId, provider.id))
			.orderBy(asc(serviceProviderSocialLinkTable.sortOrder)),
	]);

	return {
		provider: {
			id: provider.id,
			username: provider.username,
			isPublic: provider.isPublic ?? true,
			placeName: provider.placeName,
			description: provider.description,
			careerStatus: provider.careerStatus,
			studentStage: provider.studentStage,
			professionalRole: provider.professionalRole,
			practiceContext: provider.practiceContext,
			practiceModel: provider.practiceModel,
			primarySpecialization: provider.primarySpecialization,
			patientGroups: provider.patientGroups,
			profilePhotoUrl: provider.profilePhotoUrl,
			street: provider.street,
			city: provider.city,
			state: provider.state,
			postalCode: provider.postalCode,
			country: provider.country,
			supportPhone: provider.supportPhone,
			whatsappNumber: provider.whatsappNumber,
			supportEmail: provider.supportEmail,
			yearsOfExperience: provider.yearsOfExperience,
			bookingLink: provider.bookingLink,
			googleMapLink: provider.googleMapLink,
			timezone: provider.timezone,
			opensAt: provider.opensAt,
			closesAt: provider.closesAt,
			workingDays: provider.workingDays,
			weeklyHours,
			bookingPolicy: {
				maxAdvanceBookingDays: provider.maxAdvanceBookingDays,
				minimumBookingNoticeMinutes: provider.minimumBookingNoticeMinutes ?? 60,
				maxBookingsPerDay: provider.maxBookingsPerDay,
			},
			approvalMode: provider.approvalMode,
			bookingVerificationMode: provider.bookingVerificationMode,
			bookingDeliveryMode: provider.bookingDeliveryMode,
			bookingPaymentMode: provider.bookingPaymentMode,
			isPaymentCollectionEnabled: provider.isPaymentCollectionEnabled ?? false,
			notifyVia: provider.notifyVia,
			status: provider.status,
		},
		offerings,
		credentials,
		testimonials,
		socialLinks,
	};
}

export async function updateMyOsteopathProfile(
	headers: Headers,
	input: UpdateMyOsteopathProfileInput,
): Promise<UpdateMyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const provider = await getProvider(providerId);
	const username = sanitizeUsername(input.username);

	const usernameOwner = await db.query.serviceProviderTable.findFirst({
		where: eq(serviceProviderTable.username, username),
	});

	if (usernameOwner && usernameOwner.id !== provider.id) {
		throw new Error("Username is already taken.");
	}

	const updated = (
		await db
			.update(serviceProviderTable)
			.set({
				username,
				isPublic: input.isPublic,
				placeName: input.placeName?.trim() || null,
				description: input.description?.trim() || null,
				profilePhotoUrl: input.profilePhotoUrl?.trim() || null,
				street: input.street.trim(),
				city: input.city.trim(),
				state: input.state.trim(),
				postalCode: input.postalCode?.trim() || null,
				country: input.country.trim(),
				supportPhone: input.supportPhone.trim(),
				supportEmail: input.supportEmail.trim(),
				yearsOfExperience: input.yearsOfExperience,
				bookingLink: input.bookingLink?.trim() || null,
				googleMapLink: input.googleMapLink?.trim() || null,
				timezone: input.timezone.trim(),
				opensAt: input.opensAt.trim(),
				closesAt: input.closesAt.trim(),
				workingDays: input.workingDays,
				approvalMode: input.approvalMode,
				bookingVerificationMode: input.bookingVerificationMode ?? "no_otp",
				bookingDeliveryMode: input.bookingDeliveryMode,
				bookingPaymentMode: input.isPaymentCollectionEnabled ? input.bookingPaymentMode ?? "none" : "none",
				isPaymentCollectionEnabled: input.isPaymentCollectionEnabled,
				notifyVia: input.notifyVia,
				status: "active",
			})
			.where(eq(serviceProviderTable.id, provider.id))
			.returning({
				id: serviceProviderTable.id,
				username: serviceProviderTable.username,
			})
	)[0];

	return {
		ok: true,
		provider: updated,
	};
}

export async function updateProviderAvailability(
	headers: Headers,
	input: UpdateProviderAvailabilityInput,
): Promise<UpdateMyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const weeklyHours = input.availabilityMode === "simple"
		? input.workingDays.map((weekday) => ({ weekday: normalizeWeekday(weekday), startTime: input.opensAt, endTime: input.closesAt }))
		: input.weeklyHours.map((slot) => ({ ...slot, weekday: normalizeWeekday(slot.weekday) }));
	const opensAt = weeklyHours.reduce((value, slot) => slot.startTime < value ? slot.startTime : value, "23:59");
	const closesAt = weeklyHours.reduce((value, slot) => slot.endTime > value ? slot.endTime : value, "00:00");
	const workingDays = Array.from(new Set(weeklyHours.map((slot) => slot.weekday)));

	const updated = await db.transaction(async (tx) => {
		const provider = (
			await tx
				.update(serviceProviderTable)
				.set({
					timezone: input.timezone.trim(),
					opensAt,
					closesAt,
					workingDays,
					})
				.where(eq(serviceProviderTable.id, providerId))
				.returning({ id: serviceProviderTable.id, username: serviceProviderTable.username })
		)[0];

		if (input.bookingPolicy) {
			await tx
				.update(serviceProviderTable)
				.set({
					maxAdvanceBookingDays: input.bookingPolicy.maxAdvanceBookingDays,
					minimumBookingNoticeMinutes: input.bookingPolicy.minimumBookingNoticeMinutes,
					maxBookingsPerDay: input.bookingPolicy.maxBookingsPerDay,
				})
				.where(eq(serviceProviderTable.id, providerId));
		}

		await tx.delete(serviceProviderWeeklyHoursTable).where(eq(serviceProviderWeeklyHoursTable.serviceProviderId, providerId));
		if (weeklyHours.length > 0) {
			await tx.insert(serviceProviderWeeklyHoursTable).values(
				weeklyHours.map((slot) => ({ ...slot, serviceProviderId: providerId })),
			);
		}

		return provider;
	});

	return { ok: true, provider: updated };
}

export async function getProviderProfileSummary(
	headers: Headers,
): Promise<ProviderProfileSummary> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const provider = await getProvider(providerId);
	const weeklyHours = await getWeeklyHours(provider.id);
	const credentials = await db
		.select({
			id: serviceProviderCredentialTable.id,
			title: serviceProviderCredentialTable.title,
			description: serviceProviderCredentialTable.description,
			issuerName: serviceProviderCredentialTable.issuerName,
			issuerUrl: serviceProviderCredentialTable.issuerUrl,
			validFrom: serviceProviderCredentialTable.validFrom,
			validUntil: serviceProviderCredentialTable.validUntil,
			evidenceUrl: serviceProviderCredentialTable.evidenceUrl,
			isPublic: serviceProviderCredentialTable.isPublic,
			sortOrder: serviceProviderCredentialTable.sortOrder,
		})
		.from(serviceProviderCredentialTable)
		.where(eq(serviceProviderCredentialTable.serviceProviderId, provider.id))
		.orderBy(asc(serviceProviderCredentialTable.sortOrder));

	return {
		id: provider.id,
		username: provider.username,
		isPublic: provider.isPublic ?? true,
		placeName: provider.placeName,
		description: provider.description,
		careerStatus: provider.careerStatus,
		studentStage: provider.studentStage,
		professionalRole: provider.professionalRole,
		practiceContext: provider.practiceContext,
		practiceModel: provider.practiceModel,
		primarySpecialization: provider.primarySpecialization,
		patientGroups: provider.patientGroups,
		profilePhotoUrl: provider.profilePhotoUrl,
		street: provider.street,
		city: provider.city,
		state: provider.state,
		postalCode: provider.postalCode,
		country: provider.country,
		supportPhone: provider.supportPhone,
		whatsappNumber: provider.whatsappNumber,
		supportEmail: provider.supportEmail,
		yearsOfExperience: provider.yearsOfExperience,
		bookingLink: provider.bookingLink,
		googleMapLink: provider.googleMapLink,
		timezone: provider.timezone,
		opensAt: provider.opensAt,
		closesAt: provider.closesAt,
		workingDays: provider.workingDays,
		weeklyHours,
		bookingPolicy: {
			maxAdvanceBookingDays: provider.maxAdvanceBookingDays,
			minimumBookingNoticeMinutes: provider.minimumBookingNoticeMinutes ?? 60,
			maxBookingsPerDay: provider.maxBookingsPerDay,
		},
		approvalMode: provider.approvalMode,
		bookingVerificationMode: provider.bookingVerificationMode,
		bookingDeliveryMode: provider.bookingDeliveryMode,
		bookingPaymentMode: provider.bookingPaymentMode,
		isPaymentCollectionEnabled: provider.isPaymentCollectionEnabled ?? false,
		notifyVia: provider.notifyVia,
		status: provider.status,
		credentials,
	};
}

export async function upsertProviderCredential(
	headers: Headers,
	input: UpsertProviderCredentialInput,
): Promise<{ ok: true; credential: UpsertProviderCredentialInput & { id: string } }> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const values = {
		serviceProviderId: providerId,
		title: input.title.trim(),
		description: input.description?.trim() || null,
		issuerName: input.issuerName.trim(),
		issuerUrl: input.issuerUrl?.trim() || null,
		validFrom: input.validFrom ? new Date(input.validFrom) : null,
		validUntil: input.validUntil ? new Date(input.validUntil) : null,
		evidenceUrl: input.evidenceUrl.trim(),
		isPublic: Boolean(input.isPublic),
		sortOrder: input.sortOrder ?? 0,
	};

	if (input.id) {
		const existing = await db.query.serviceProviderCredentialTable.findFirst({
			where: eq(serviceProviderCredentialTable.id, input.id),
		});
		if (!existing || existing.serviceProviderId !== providerId) throw new Error("Credential not found.");
		await db.update(serviceProviderCredentialTable).set(values).where(eq(serviceProviderCredentialTable.id, input.id));
		return { ok: true, credential: { ...input, id: input.id } };
	}

	const [credential] = await db.insert(serviceProviderCredentialTable).values(values).returning({ id: serviceProviderCredentialTable.id });
	return { ok: true, credential: { ...input, id: credential.id } };
}

export async function deleteProviderCredential(headers: Headers, id: string): Promise<{ ok: true }> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const existing = await db.query.serviceProviderCredentialTable.findFirst({ where: eq(serviceProviderCredentialTable.id, id) });
	if (!existing || existing.serviceProviderId !== providerId) throw new Error("Credential not found.");
	await db.delete(serviceProviderCredentialTable).where(eq(serviceProviderCredentialTable.id, id));
	return { ok: true };
}

export async function updateProviderPublicDetails(
	headers: Headers,
	input: UpdateProviderPublicDetailsInput,
): Promise<UpdateMyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const username = sanitizeUsername(input.username);
	const usernameOwner = await db.query.serviceProviderTable.findFirst({
		where: eq(serviceProviderTable.username, username),
	});

	if (usernameOwner && usernameOwner.id !== providerId) {
		throw new Error("Username is already taken.");
	}

	const [updated] = await db
		.update(serviceProviderTable)
		.set({
			username,
			isPublic: input.isPublic,
			placeName: input.placeName?.trim() || null,
			description: input.description?.trim() || null,
			careerStatus: input.careerStatus ?? null,
			studentStage: input.studentStage ?? null,
			professionalRole: input.professionalRole ?? null,
			practiceContext: input.practiceContext ?? null,
			practiceModel: input.practiceModel ?? null,
			primarySpecialization: input.primarySpecialization?.trim() || null,
			patientGroups: input.patientGroups ?? [],
			supportPhone: input.supportPhone.trim(),
			supportEmail: input.supportEmail.trim(),
			yearsOfExperience: input.yearsOfExperience,
			status: "active",
		})
		.where(eq(serviceProviderTable.id, providerId))
		.returning({
			id: serviceProviderTable.id,
			username: serviceProviderTable.username,
		});

	return { ok: true, provider: updated };
}

export async function updateProviderLocation(
	headers: Headers,
	input: UpdateProviderLocationInput,
): Promise<UpdateMyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const updated = (
		await db
			.update(serviceProviderTable)
			.set({
				street: input.street.trim(),
				city: input.city.trim(),
				state: input.state.trim(),
				postalCode: input.postalCode?.trim() || null,
				country: input.country.trim(),
				googleMapLink: input.googleMapLink?.trim() || null,
			})
			.where(eq(serviceProviderTable.id, providerId))
			.returning({ id: serviceProviderTable.id, username: serviceProviderTable.username })
	)[0];

	return { ok: true, provider: updated };
}

export async function updateProviderBooking(
	headers: Headers,
	input: UpdateProviderBookingInput,
): Promise<UpdateMyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const updated = (
		await db
			.update(serviceProviderTable)
			.set({
				approvalMode: input.approvalMode,
				bookingVerificationMode: "no_otp",
				bookingDeliveryMode: input.bookingDeliveryMode,
				bookingPaymentMode: "none",
				isPaymentCollectionEnabled: false,
				notifyVia: input.notifyVia,
				bookingLink: input.bookingLink?.trim() || null,
				...(input.bookingDeliveryMode === "wa_redirect" || input.bookingDeliveryMode === "both"
					? { whatsappNumber: input.whatsappNumber?.trim() || null }
					: {}),
			})
			.where(eq(serviceProviderTable.id, providerId))
			.returning({ id: serviceProviderTable.id, username: serviceProviderTable.username })
	)[0];

	return { ok: true, provider: updated };
}

export async function updateProviderProfilePhoto(
	headers: Headers,
	input: UpdateProviderProfilePhotoInput,
): Promise<{ ok: true; profilePhotoUrl: string | null }> {
	const { providerId } = await requireOsteopathyProvider(headers);
	const profilePhotoUrl = input.profilePhotoUrl?.trim() || null;

	await db
		.update(serviceProviderTable)
		.set({ profilePhotoUrl })
		.where(eq(serviceProviderTable.id, providerId));

	return { ok: true, profilePhotoUrl };
}
