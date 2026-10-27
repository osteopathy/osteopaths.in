import { and, asc, eq, inArray, isNull, or } from "drizzle-orm";
import { db } from "#/db";
import {
	serviceProviderCredentialTable,
	serviceProviderDateWiseScheduleTable,
	serviceProviderOfferingTable,
	serviceProviderPracticeLocationTable,
	serviceProviderSocialLinkTable,
	serviceProviderSpecializationTable,
	serviceProviderStatTable,
	serviceProviderTable,
	serviceProviderTestimonialTable,
	serviceProviderWeeklyHoursTable,
	serviceSpecializationTable,
	serviceStatDefinitionTable,
	serviceTable,
} from "#/db/schema";
import { requireOsteopathyProvider } from "#/features/provider-app/provider-access.server";
import { serviceSlugExists } from "#/lib/service-registry.server";
import type {
	MyOsteopathProfileResponse,
	ProviderProfileSummary,
	UpdateMyOsteopathProfileInput,
	UpdateMyOsteopathProfileResponse,
	UpdateProviderProfilePhotoInput,
	UpdateProviderAvailabilityInput,
	UpdateProviderLocationInput,
	UpdateProviderBookingInput,
	UpdateProviderPaymentInput,
	ProviderWeeklyHour,
	UpdateProviderPublicDetailsInput,
	UpsertProviderCredentialInput,
} from "./types";
import type { PaymentFormValues } from "#/features/provider-app/profile-settings/form";

function normalizePaymentInput(data: PaymentFormValues): UpdateProviderPaymentInput {
	const bookingPaymentMode = data.bookingPaymentMode === "platform_collect" ? "platform_collect" : "transfer_signal";
	const defaultTiming = data.defaultTiming === "after_session" ? "after_session" : "before_session";
	const payoutSchedule = data.payoutSchedule === "monthly" ? "monthly" : "weekly";
	const activeProvider = data.activeProvider === "razorpay" ? "razorpay" : null;
	const cutoff = Number(data.patientCancellationCutoffMinutes);
	if (!Number.isFinite(cutoff) || cutoff < 0) throw new Error("Cancellation cutoff must be 0 or greater.");
	return {
		bookingPaymentMode,
		isPaymentCollectionEnabled: Boolean(data.isPaymentCollectionEnabled),
		defaultTiming,
		activeProvider,
		payoutSchedule,
		patientCancellationCutoffMinutes: Math.floor(cutoff),
		noShowRefund: Boolean(data.noShowRefund),
	};
}
import { isValidMinimumBookingNotice, normalizeWeekday } from "./booking-domain";
import { careerStatusFromAnswers, clearUnansweredFollowUps, resolveStudyingAndPracticing } from "#/features/provider-app/profile-settings/studying-practicing";
import { validateScheduleWindows } from "#/features/provider-app/locations/validation";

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

async function getProfileChoices(provider: Awaited<ReturnType<typeof getProvider>>) {
	const [service, specializationOptions, chosen] = await Promise.all([
		db.query.serviceTable.findFirst({ where: eq(serviceTable.id, provider.serviceId), columns: { practiceSettings: true } }),
		db
			.select({ value: serviceSpecializationTable.id, label: serviceSpecializationTable.label })
			.from(serviceSpecializationTable)
			.where(eq(serviceSpecializationTable.serviceId, provider.serviceId))
			.orderBy(asc(serviceSpecializationTable.sortOrder), asc(serviceSpecializationTable.label)),
		db
			.select({ id: serviceProviderSpecializationTable.specializationId })
			.from(serviceProviderSpecializationTable)
			.where(eq(serviceProviderSpecializationTable.serviceProviderId, provider.id))
			.orderBy(asc(serviceProviderSpecializationTable.sortOrder)),
	]);

	return {
		...resolveStudyingAndPracticing(provider),
		practiceSettingOptions: service?.practiceSettings ?? [],
		specializationOptions,
		specializationIds: chosen.map((row) => row.id),
	};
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

async function getProviderStats(providerId: string, serviceId: string) {
	return db
		.select({
			id: serviceStatDefinitionTable.id,
			key: serviceStatDefinitionTable.key,
			label: serviceStatDefinitionTable.label,
			description: serviceStatDefinitionTable.description,
			value: serviceProviderStatTable.value,
		})
		.from(serviceStatDefinitionTable)
		.leftJoin(
			serviceProviderStatTable,
			and(
				eq(serviceProviderStatTable.statDefinitionId, serviceStatDefinitionTable.id),
				eq(serviceProviderStatTable.serviceProviderId, providerId),
			),
		)
		.where(eq(serviceStatDefinitionTable.serviceId, serviceId))
		.orderBy(asc(serviceStatDefinitionTable.sortOrder));
}

export async function getMyOsteopathProfile(headers: Headers, serviceSlug: string): Promise<MyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const provider = await getProvider(providerId);
	const weeklyHours = await getWeeklyHours(provider.id);

	const [offerings, credentials, testimonials, socialLinks, stats] = await Promise.all([
		db
			.select({
				id: serviceProviderOfferingTable.id,
				name: serviceProviderOfferingTable.name,
				description: serviceProviderOfferingTable.description,
				durationMinutes: serviceProviderOfferingTable.durationMinutes,
				price: serviceProviderOfferingTable.price,
				isPriceSharedByProvider: serviceProviderOfferingTable.isPriceSharedByProvider,
				currency: serviceProviderOfferingTable.currency,
				paymentTiming: serviceProviderOfferingTable.paymentTiming,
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
		getProviderStats(provider.id, provider.serviceId),
	]);

	return {
		provider: {
			id: provider.id,
			username: provider.username,
			visibilityType: provider.visibilityType,
			placeName: provider.placeName,
			description: provider.description,
			...(await getProfileChoices(provider)),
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
			paymentSettings: provider.paymentSettings,
			notifyVia: provider.notifyVia,
			status: provider.status,
		},
		offerings,
		credentials,
		testimonials,
		socialLinks,
		stats,
	};
}

export async function updateMyOsteopathProfile(
	headers: Headers, serviceSlug: string, input: UpdateMyOsteopathProfileInput,
): Promise<UpdateMyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const provider = await getProvider(providerId);
	const username = sanitizeUsername(input.username);
	if (await serviceSlugExists(username)) {
		throw new Error("This username is reserved for a service. Please choose another.");
	}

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
				visibilityType: input.visibilityType,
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
	headers: Headers, serviceSlug: string, input: UpdateProviderAvailabilityInput,
): Promise<UpdateMyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const weeklyWindows = input.weeklyWindows.map((window) => ({
		locationId: window.locationId.trim(),
		weekday: normalizeWeekday(window.weekday ?? ""),
		startTime: window.startTime?.trim() ?? null,
		endTime: window.endTime?.trim() ?? null,
	}));
	const dateOverrides = input.dateOverrides.map((window) => ({
		locationId: window.disabled ? "" : window.locationId.trim(),
		date: window.date?.trim(),
		disabled: Boolean(window.disabled),
		startTime: window.disabled ? null : window.startTime?.trim() ?? null,
		endTime: window.disabled ? null : window.endTime?.trim() ?? null,
	}));
	if (!input.timezone.trim()) throw new Error("Timezone is required.");
	if (weeklyWindows.length === 0) throw new Error("Add at least one weekly Schedule window.");
	validateScheduleWindows(weeklyWindows, dateOverrides);
	if (!isValidMinimumBookingNotice(input.bookingPolicy.minimumBookingNoticeMinutes)) {
		throw new Error("Minimum booking notice must be a multiple of 15 minutes.");
	}
	const provider = await getProvider(providerId);
	const activeLocations = await db.select({
		id: serviceProviderPracticeLocationTable.id,
		isPrimary: serviceProviderPracticeLocationTable.isPrimary,
	}).from(serviceProviderPracticeLocationTable).where(and(
		eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId),
		eq(serviceProviderPracticeLocationTable.isActive, true),
	));
	const allowedLocationIds = new Set(
		provider.appointmentLocationMode === "single"
			? activeLocations.filter((location) => location.isPrimary).map((location) => location.id)
			: activeLocations.map((location) => location.id),
	);
	const primaryLocationId = activeLocations.find((location) => location.isPrimary)?.id;
	if (provider.appointmentLocationMode === "single" && !primaryLocationId) {
		throw new Error("Choose an active primary Practice location before saving availability.");
	}
	const openWindows = [...weeklyWindows, ...dateOverrides.filter((window) => !window.disabled)];
	if (!openWindows.every((window) => allowedLocationIds.has(window.locationId))) {
		throw new Error("Schedule windows must use an active Practice location allowed by the current location mode.");
	}
	const opensAt = weeklyWindows.reduce(
		(value, window) => window.startTime && window.startTime < value ? window.startTime : value,
		"23:59",
	);
	const closesAt = weeklyWindows.reduce(
		(value, window) => window.endTime && window.endTime > value ? window.endTime : value,
		"00:00",
	);
	const workingDays = Array.from(new Set(weeklyWindows.map((window) => window.weekday)));

	const updated = await db.transaction(async (tx) => {
		const updatedProvider = (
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

		await tx.delete(serviceProviderWeeklyHoursTable).where(
			provider.appointmentLocationMode === "single"
				? and(
					eq(serviceProviderWeeklyHoursTable.serviceProviderId, providerId),
					eq(serviceProviderWeeklyHoursTable.locationId, primaryLocationId),
				)
				: eq(serviceProviderWeeklyHoursTable.serviceProviderId, providerId),
		);
		await tx.delete(serviceProviderDateWiseScheduleTable).where(
			provider.appointmentLocationMode === "single"
				? and(
					eq(serviceProviderDateWiseScheduleTable.serviceProviderId, providerId),
					or(
						eq(serviceProviderDateWiseScheduleTable.locationId, primaryLocationId),
						isNull(serviceProviderDateWiseScheduleTable.locationId),
					),
				)
				: eq(serviceProviderDateWiseScheduleTable.serviceProviderId, providerId),
		);
		if (weeklyWindows.length > 0) {
			await tx.insert(serviceProviderWeeklyHoursTable).values(
				weeklyWindows.map((window) => ({
					serviceProviderId: providerId,
					locationId: window.locationId,
					weekday: normalizeWeekday(window.weekday!),
					startTime: window.startTime!,
					endTime: window.endTime!,
				})),
			);
		}
		if (dateOverrides.length > 0) {
			await tx.insert(serviceProviderDateWiseScheduleTable).values(
				dateOverrides.map((window) => ({
					serviceProviderId: providerId,
					locationId: window.disabled ? null : window.locationId,
					date: window.date!,
					startTime: window.disabled ? null : window.startTime,
					endTime: window.disabled ? null : window.endTime,
					disabled: Boolean(window.disabled),
				})),
			);
		}

		return updatedProvider;
	});

	return { ok: true, provider: updated };
}

export async function getProviderProfileSummary(
	headers: Headers, serviceSlug: string
): Promise<ProviderProfileSummary> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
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
	const stats = await getProviderStats(provider.id, provider.serviceId);

	return {
		id: provider.id,
		username: provider.username,
		visibilityType: provider.visibilityType,
		placeName: provider.placeName,
		description: provider.description,
		...(await getProfileChoices(provider)),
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
		stats,
	};
}

export async function upsertProviderCredential(
	headers: Headers, serviceSlug: string, input: UpsertProviderCredentialInput,
): Promise<{ ok: true; credential: UpsertProviderCredentialInput & { id: string } }> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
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

export async function deleteProviderCredential(headers: Headers, serviceSlug: string, id: string): Promise<{ ok: true }> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const existing = await db.query.serviceProviderCredentialTable.findFirst({ where: eq(serviceProviderCredentialTable.id, id) });
	if (!existing || existing.serviceProviderId !== providerId) throw new Error("Credential not found.");
	await db.delete(serviceProviderCredentialTable).where(eq(serviceProviderCredentialTable.id, id));
	return { ok: true };
}

export async function updateProviderPublicDetails(
	headers: Headers, serviceSlug: string, input: UpdateProviderPublicDetailsInput,
): Promise<UpdateMyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const provider = await getProvider(providerId);
	const username = sanitizeUsername(input.username);
	if (await serviceSlugExists(username)) {
		throw new Error("This username is reserved for a service. Please choose another.");
	}
	const usernameOwner = await db.query.serviceProviderTable.findFirst({
		where: eq(serviceProviderTable.username, username),
	});

	if (usernameOwner && usernameOwner.id !== providerId) {
		throw new Error("Username is already taken.");
	}

	const answers = clearUnansweredFollowUps({
		isStudying: Boolean(input.isStudying),
		isPracticing: Boolean(input.isPracticing),
		studentStage: input.studentStage ?? null,
		practiceContext: input.practiceContext ?? null,
	});

	const [updated] = await db
		.update(serviceProviderTable)
		.set({
			username,
			visibilityType: input.visibilityType,
			placeName: input.placeName?.trim() || null,
			description: input.description?.trim() || null,
			...answers,
			careerStatus: careerStatusFromAnswers(answers),
			primarySpecialization: input.primarySpecialization?.trim() || null,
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

	const specializationIds = [...new Set(input.specializationIds ?? [])];
	const validSpecializations = specializationIds.length
		? await db
			.select({ id: serviceSpecializationTable.id })
			.from(serviceSpecializationTable)
			.where(and(eq(serviceSpecializationTable.serviceId, provider.serviceId), inArray(serviceSpecializationTable.id, specializationIds)))
		: [];
	if (validSpecializations.length !== specializationIds.length) {
		throw new Error("Choose specializations from this Service's list.");
	}
	await db.delete(serviceProviderSpecializationTable).where(eq(serviceProviderSpecializationTable.serviceProviderId, providerId));
	if (specializationIds.length) {
		await db.insert(serviceProviderSpecializationTable).values(
			specializationIds.map((specializationId, index) => ({ serviceProviderId: providerId, specializationId, sortOrder: index })),
		);
	}

	const statDefinition = await db.query.serviceStatDefinitionTable.findFirst({
		where: and(
			eq(serviceStatDefinitionTable.serviceId, provider.serviceId),
			eq(serviceStatDefinitionTable.key, "patients_treated"),
		),
		columns: { id: true },
	});
	if (statDefinition) {
		const value = input.patientsTreated?.trim() || "";
		const existingStat = await db.query.serviceProviderStatTable.findFirst({
			where: and(
				eq(serviceProviderStatTable.serviceProviderId, providerId),
				eq(serviceProviderStatTable.statDefinitionId, statDefinition.id),
			),
			columns: { id: true },
		});
		if (value) {
			if (existingStat) {
				await db.update(serviceProviderStatTable).set({ value }).where(eq(serviceProviderStatTable.id, existingStat.id));
			} else {
				await db.insert(serviceProviderStatTable).values({
					serviceProviderId: providerId,
					statDefinitionId: statDefinition.id,
					value,
				});
			}
		} else if (existingStat) {
			await db.delete(serviceProviderStatTable).where(eq(serviceProviderStatTable.id, existingStat.id));
		}
	}

	return { ok: true, provider: updated };
}

export async function updateProviderLocation(
	headers: Headers, serviceSlug: string, input: UpdateProviderLocationInput,
): Promise<UpdateMyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const values = {
		street: input.street.trim(),
		city: input.city.trim(),
		state: input.state.trim(),
		postalCode: input.postalCode?.trim() || null,
		country: input.country.trim(),
		googleMapLink: input.googleMapLink?.trim() || null,
	};
	const updated = await db.transaction(async (tx) => {
		const provider = (
			await tx
			.update(serviceProviderTable)
			.set(values)
			.where(eq(serviceProviderTable.id, providerId))
			.returning({ id: serviceProviderTable.id, username: serviceProviderTable.username })
		)[0];
		await tx.update(serviceProviderPracticeLocationTable)
			.set(values)
			.where(and(
				eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId),
				eq(serviceProviderPracticeLocationTable.isPrimary, true),
			));
		return provider;
	});

	return { ok: true, provider: updated };
}

export async function updateProviderBooking(
	headers: Headers, serviceSlug: string, input: UpdateProviderBookingInput,
): Promise<UpdateMyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const updated = (
		await db
			.update(serviceProviderTable)
			.set({
				approvalMode: input.approvalMode,
				bookingVerificationMode: input.bookingVerificationMode ?? "no_otp",
				bookingDeliveryMode: input.bookingDeliveryMode,
				notifyVia: input.notifyVia,
				bookingLink: input.bookingLink?.trim() || null,
				...(input.bookingDeliveryMode === "wa_redirect" || input.bookingDeliveryMode === "both" || input.notifyVia === "whatsapp"
					? { whatsappNumber: input.whatsappNumber?.trim() || null }
					: {}),
			})
			.where(eq(serviceProviderTable.id, providerId))
			.returning({ id: serviceProviderTable.id, username: serviceProviderTable.username })
	)[0];

	return { ok: true, provider: updated };
}

export async function updateProviderPayment(
	headers: Headers, serviceSlug: string, input: PaymentFormValues,
): Promise<UpdateMyOsteopathProfileResponse> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const current = await db.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId) });
	if (!current) throw new Error("Provider not found.");
	const normalized = normalizePaymentInput(input);
	const paymentSettings = {
		...current.paymentSettings,
		defaultTiming: normalized.defaultTiming ?? current.paymentSettings.defaultTiming,
		activeProvider: normalized.activeProvider || null,
		payoutSchedule: normalized.payoutSchedule ?? current.paymentSettings.payoutSchedule,
		patientCancellationCutoffMinutes: Math.max(0, Number(normalized.patientCancellationCutoffMinutes ?? current.paymentSettings.patientCancellationCutoffMinutes)),
		noShowRefund: Boolean(normalized.noShowRefund ?? current.paymentSettings.noShowRefund),
		providerConnected: current.paymentSettings.providerConnected ?? false,
		settlementCurrency: "INR" as const,
	};
	const updated = (
		await db
			.update(serviceProviderTable)
			.set({
				bookingPaymentMode: normalized.isPaymentCollectionEnabled ? normalized.bookingPaymentMode : "none",
				isPaymentCollectionEnabled: Boolean(normalized.isPaymentCollectionEnabled),
				paymentSettings,
			})
			.where(eq(serviceProviderTable.id, providerId))
			.returning({ id: serviceProviderTable.id, username: serviceProviderTable.username })
	)[0];

	return { ok: true, provider: updated };
}

export async function updateProviderProfilePhoto(
	headers: Headers, serviceSlug: string, input: UpdateProviderProfilePhotoInput,
): Promise<{ ok: true; profilePhotoUrl: string | null }> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const profilePhotoUrl = input.profilePhotoUrl?.trim() || null;

	await db
		.update(serviceProviderTable)
		.set({ profilePhotoUrl })
		.where(eq(serviceProviderTable.id, providerId));

	return { ok: true, profilePhotoUrl };
}
