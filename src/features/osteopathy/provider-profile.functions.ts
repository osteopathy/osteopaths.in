import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import {
	getMyOsteopathProfile,
	getProviderProfileSummary,
	updateProviderAvailability,
	updateProviderBooking,
	updateProviderPayment,
	updateProviderLocation,
	upsertProviderCredential,
	deleteProviderCredential,
	updateMyOsteopathProfile,
	updateProviderProfilePhoto,
	updateProviderPublicDetails,
} from "./provider-profile.server";
import type {
	MyOsteopathProfileResponse,
	ProviderProfileSummary,
	UpdateMyOsteopathProfileInput,
	UpdateMyOsteopathProfileResponse,
	UpdateProviderAvailabilityInput,
	UpdateProviderLocationInput,
	UpdateProviderBookingInput,
	UpdateProviderPublicDetailsInput,
} from "./types";
import {
	appointmentBookingSchema,
	credentialSchema,
	locationSchema,
	profilePhotoSchema,
	publicDetailsSchema,
	paymentSchema,
} from "#/features/provider-app/profile-settings/form";
import { withServiceSlug } from "#/features/provider-app/with-service-slug";

const serviceSlugSchema = z.string().trim().min(1);

function requireServiceSlug(raw: unknown): string {
	const service = raw && typeof raw === "object" ? (raw as { service?: unknown }).service : undefined;
	if (typeof service !== "string" || !service.trim()) {
		throw new Error("Missing service context.");
	}
	return service.trim();
}

function normalizeUpdateInput(data: UpdateMyOsteopathProfileInput): UpdateMyOsteopathProfileInput {
	if (!["public", "unlisted", "private"].includes(data?.visibilityType)) {
		throw new Error("A valid profile visibility is required.");
	}
	const validBookingModes = {
		approvalMode: ["auto_approve", "manual_approval", "smart_approval"],
		notifyVia: ["none", "whatsapp", "sms", "email"],
	} as const;
	for (const [field, values] of Object.entries(validBookingModes)) {
		if (!values.includes(data[field as keyof typeof validBookingModes] as never)) {
			throw new Error(`A valid ${field} is required.`);
		}
	}
	if (!data?.username?.trim()) {
		throw new Error("Username is required.");
	}
	if (!data?.street?.trim()) {
		throw new Error("Street is required.");
	}
	if (!data?.city?.trim()) {
		throw new Error("City is required.");
	}
	if (!data?.state?.trim()) {
		throw new Error("State is required.");
	}
	if (!data?.country?.trim()) {
		throw new Error("Country is required.");
	}
	if (!data?.supportPhone?.trim()) {
		throw new Error("Support phone is required.");
	}
	if (!data?.supportEmail?.trim()) {
		throw new Error("Support email is required.");
	}
	if (!Number.isFinite(data?.yearsOfExperience) || data.yearsOfExperience < 0) {
		throw new Error("Years of experience must be 0 or greater.");
	}
	if (!data?.timezone?.trim()) {
		throw new Error("Timezone is required.");
	}
	if (!data?.opensAt?.trim() || !data?.closesAt?.trim()) {
		throw new Error("Opening and closing times are required.");
	}

	const workingDays = Array.isArray(data.workingDays)
		? data.workingDays.map((day) => String(day).trim()).filter(Boolean)
		: [];

	if (workingDays.length === 0) {
		throw new Error("At least one working day is required.");
	}

	return {
		...data,
		visibilityType: data.visibilityType,
		username: data.username.trim(),
		placeName: data.placeName?.trim() || "",
		description: data.description?.trim() || "",
		primarySpecialization: data.primarySpecialization?.trim() || "",
		patientGroups: Array.isArray(data.patientGroups)
			? data.patientGroups.map((group) => String(group).trim()).filter(Boolean)
			: [],
		supportPhone: data.supportPhone.trim(),
		supportEmail: data.supportEmail.trim(),
		bookingLink: data.bookingLink?.trim() || "",
		googleMapLink: data.googleMapLink?.trim() || "",
		timezone: data.timezone.trim(),
		opensAt: data.opensAt.trim(),
		closesAt: data.closesAt.trim(),
		workingDays,
		bookingVerificationMode: data.otpVerificationEnabled ? "otp_required" : "no_otp",
		otpVerificationEnabled: Boolean(data.otpVerificationEnabled),
		bookingDeliveryMode: data.bookingDeliveryMode,
		notifyVia: data.notifyVia,
		bookingPaymentMode: data.isPaymentCollectionEnabled ? data.bookingPaymentMode : "none",
		isPaymentCollectionEnabled: Boolean(data.isPaymentCollectionEnabled),
	};
}

function normalizePublicDetailsInput(data: UpdateProviderPublicDetailsInput): UpdateProviderPublicDetailsInput {
	if (!["public", "unlisted", "private"].includes(data?.visibilityType)) {
		throw new Error("A valid profile visibility is required.");
	}
	if (!data?.username?.trim()) throw new Error("Username is required.");
	if (!data?.supportPhone?.trim()) throw new Error("Support phone is required.");
	if (!data?.supportEmail?.trim()) throw new Error("Support email is required.");
	if (!Number.isFinite(data?.yearsOfExperience) || data.yearsOfExperience < 0) {
		throw new Error("Years of experience must be 0 or greater.");
	}

	return {
		...data,
		visibilityType: data.visibilityType,
		username: data.username.trim(),
		placeName: data.placeName?.trim() || "",
		description: data.description?.trim() || "",
		supportPhone: data.supportPhone.trim(),
		supportEmail: data.supportEmail.trim(),
	};
}

function normalizeLocationInput(data: UpdateProviderLocationInput): UpdateProviderLocationInput {
	if (!data?.street?.trim()) throw new Error("Street is required.");
	if (!data?.city?.trim()) throw new Error("City is required.");
	if (!data?.state?.trim()) throw new Error("State is required.");
	if (!data?.country?.trim()) throw new Error("Country is required.");
	return {
		street: data.street.trim(),
		city: data.city.trim(),
		state: data.state.trim(),
		postalCode: data.postalCode?.trim() || "",
		country: data.country.trim(),
		googleMapLink: data.googleMapLink?.trim() || "",
	};
}

function normalizeBookingInput(data: UpdateProviderBookingInput): UpdateProviderBookingInput {
	if (!data?.approvalMode || !data?.bookingDeliveryMode || !data?.notifyVia) {
		throw new Error("Complete the appointment booking settings.");
	}
	if (!["platform", "wa_redirect", "both"].includes(data.bookingDeliveryMode)) {
		throw new Error("Choose a valid booking delivery mode.");
	}
	// Only WhatsApp is sent today; SMS and email are not offered.
	if (!["none", "whatsapp"].includes(data.notifyVia)) {
		throw new Error("Choose a notification channel that is supported: WhatsApp or none.");
	}
	if (data.notifyVia === "whatsapp") {
		const digits = (data.whatsappNumber ?? "").replace(/\D/g, "");
		if (digits.length < 10 || digits.length > 15) {
			throw new Error("Enter the WhatsApp number that should receive notifications, including the country code.");
		}
	}
	return {
		approvalMode: data.approvalMode,
		bookingDeliveryMode: data.bookingDeliveryMode,
		notifyVia: data.notifyVia as UpdateProviderBookingInput["notifyVia"],
		bookingVerificationMode: data.otpVerificationEnabled ? "otp_required" : "no_otp",
		otpVerificationEnabled: Boolean(data.otpVerificationEnabled),
		bookingLink: data.bookingLink?.trim() || "",
		whatsappNumber: data.whatsappNumber?.trim() || "",
	};
}

export const getMyOsteopathProfileFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: serviceSlugSchema }))
	.handler(async ({ data }): Promise<MyOsteopathProfileResponse> => {
		const request = getRequest();
		return getMyOsteopathProfile(request.headers, data.service);
	});

export const updateMyOsteopathProfileFn = createServerFn({ method: "POST" })
	.validator((raw: { service: string } & UpdateMyOsteopathProfileInput) => {
		const { service, ...rest } = raw;
		return {
			service: requireServiceSlug({ service }),
			data: normalizeUpdateInput(rest as UpdateMyOsteopathProfileInput),
		};
	})
	.handler(async ({ data }): Promise<UpdateMyOsteopathProfileResponse> => {
		const request = getRequest();
		return updateMyOsteopathProfile(request.headers, data.service, data.data);
	});

export const getProviderProfileSummaryFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: serviceSlugSchema }))
	.handler(async ({ data }): Promise<ProviderProfileSummary> => {
		const request = getRequest();
		return getProviderProfileSummary(request.headers, data.service);
	});

export const updateProviderPublicDetailsFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(publicDetailsSchema))
	.handler(async ({ data }): Promise<UpdateMyOsteopathProfileResponse> => {
		const request = getRequest();
		return updateProviderPublicDetails(request.headers, data.service, normalizePublicDetailsInput(data.data));
	});

export const updateProviderAvailabilityFn = createServerFn({ method: "POST" })
	.validator(z.object({
		service: serviceSlugSchema,
		availabilityMode: z.enum(["simple", "weekly"]),
		timezone: z.string(),
		weeklyWindows: z.array(z.object({
			locationId: z.string(),
			weekday: z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]).optional(),
			startTime: z.string().nullable(),
			endTime: z.string().nullable(),
		})),
		dateOverrides: z.array(z.object({
			locationId: z.string(),
			date: z.string().optional(),
			startTime: z.string().nullable(),
			endTime: z.string().nullable(),
			disabled: z.boolean().optional(),
		})),
		bookingPolicy: z.object({
			maxAdvanceBookingDays: z.number().int().min(0).nullable(),
			minimumBookingNoticeMinutes: z.number().int().min(0),
			maxBookingsPerDay: z.number().int().min(0).nullable(),
		}),
	}))
	.handler(async ({ data }): Promise<UpdateMyOsteopathProfileResponse> => {
		const request = getRequest();
		const { service, ...rest } = data;
		return updateProviderAvailability(request.headers, service, rest as UpdateProviderAvailabilityInput);
	});

export const updateProviderLocationFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(locationSchema))
	.handler(async ({ data }): Promise<UpdateMyOsteopathProfileResponse> => {
		const request = getRequest();
		return updateProviderLocation(request.headers, data.service, normalizeLocationInput(data.data.address));
	});

export const upsertProviderCredentialFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(credentialSchema))
	.handler(async ({ data }) => {
		const request = getRequest();
		return upsertProviderCredential(request.headers, data.service, {
			id: data.data.id,
			title: data.data.title.trim(),
			description: data.data.description?.trim() || "",
			issuerName: data.data.issuerName.trim(),
			issuerUrl: data.data.issuerUrl?.trim() || "",
			evidenceUrl: data.data.evidenceUrl.trim(),
			isPublic: Boolean(data.data.isPublic),
			validFrom: data.data.validity?.validFrom instanceof Date ? data.data.validity.validFrom.getTime() : null,
			validUntil: data.data.validity?.validUntil instanceof Date ? data.data.validity.validUntil.getTime() : null,
		});
	});

export const deleteProviderCredentialFn = createServerFn({ method: "POST" })
	.validator((data: { service: string; id: string }) => {
		const service = requireServiceSlug(data);
		if (!data?.id?.trim()) throw new Error("Credential id is required.");
		return { service, id: data.id.trim() };
	})
	.handler(async ({ data }) => {
		const request = getRequest();
		return deleteProviderCredential(request.headers, data.service, data.id);
	});

export const updateProviderBookingFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(appointmentBookingSchema))
	.handler(async ({ data }): Promise<UpdateMyOsteopathProfileResponse> => {
		const request = getRequest();
		return updateProviderBooking(request.headers, data.service, normalizeBookingInput(data.data));
});

export const updateProviderPaymentFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(paymentSchema))
	.handler(async ({ data }): Promise<UpdateMyOsteopathProfileResponse> => {
		const request = getRequest();
		return updateProviderPayment(request.headers, data.service, data.data);
	});

export const updateProviderProfilePhotoFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(profilePhotoSchema))
	.handler(async ({ data }): Promise<{ ok: true; profilePhotoUrl: string | null }> => {
		const request = getRequest();
		return updateProviderProfilePhoto(request.headers, data.service, {
			profilePhotoUrl: data.data.profilePhotoUrl?.trim() || "",
		});
	});
