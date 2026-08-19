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
	UpdateProviderPaymentInput,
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
import type { PaymentFormValues } from "#/features/provider-app/profile-settings/form";

function normalizePaymentInput(data: PaymentFormValues): UpdateProviderPaymentInput {
	const bookingPaymentMode = data.bookingPaymentMode === "platform_collect" ? "platform_collect" : "transfer_signal";
	const defaultTiming = data.defaultTiming === "after_session" ? "after_session" : "before_session";
	const payoutSchedule = data.payoutSchedule === "monthly" ? "monthly" : "weekly";
	const activeProvider = data.activeProvider === "razorpay" || data.activeProvider === "paytm" || data.activeProvider === "google_pay"
		? data.activeProvider
		: null;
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
		bookingVerificationMode: "no_otp",
		otpVerificationEnabled: false,
		bookingDeliveryMode: data.bookingDeliveryMode,
		notifyVia: "none",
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
	if (!["none", "whatsapp", "sms", "email"].includes(data.notifyVia)) {
		throw new Error("Choose a valid notification channel.");
	}
	return {
		approvalMode: data.approvalMode,
		bookingDeliveryMode: data.bookingDeliveryMode,
		notifyVia: "none",
		otpVerificationEnabled: false,
		bookingLink: data.bookingLink?.trim() || "",
		whatsappNumber: data.whatsappNumber?.trim() || "",
	};
}

export const getMyOsteopathProfileFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<MyOsteopathProfileResponse> => {
		const request = getRequest();
		return getMyOsteopathProfile(request.headers);
	},
);

export const updateMyOsteopathProfileFn = createServerFn({ method: "POST" })
	.validator((data: UpdateMyOsteopathProfileInput) => normalizeUpdateInput(data))
	.handler(async ({ data }): Promise<UpdateMyOsteopathProfileResponse> => {
		const request = getRequest();
		return updateMyOsteopathProfile(request.headers, data);
	});

export const getProviderProfileSummaryFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<ProviderProfileSummary> => {
		const request = getRequest();
		return getProviderProfileSummary(request.headers);
	},
);

export const updateProviderPublicDetailsFn = createServerFn({ method: "POST" })
	.validator(publicDetailsSchema)
	.handler(async ({ data }): Promise<UpdateMyOsteopathProfileResponse> => {
		const request = getRequest();
		return updateProviderPublicDetails(request.headers, normalizePublicDetailsInput(data));
	});

export const updateProviderAvailabilityFn = createServerFn({ method: "POST" })
	.validator(z.object({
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
		return updateProviderAvailability(request.headers, data as UpdateProviderAvailabilityInput);
	});

export const updateProviderLocationFn = createServerFn({ method: "POST" })
	.validator(locationSchema)
	.handler(async ({ data }): Promise<UpdateMyOsteopathProfileResponse> => {
		const request = getRequest();
		return updateProviderLocation(request.headers, normalizeLocationInput({
			...data.address,
			googleMapLink: data.googleMapLink,
		}));
	});

export const upsertProviderCredentialFn = createServerFn({ method: "POST" })
	.validator(credentialSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return upsertProviderCredential(request.headers, {
			id: data.id,
			title: data.title.trim(),
			description: data.description?.trim() || "",
			issuerName: data.issuerName.trim(),
			issuerUrl: data.issuerUrl?.trim() || "",
			evidenceUrl: data.evidenceUrl.trim(),
			isPublic: Boolean(data.isPublic),
			validFrom: data.validity?.validFrom instanceof Date ? data.validity.validFrom.getTime() : null,
			validUntil: data.validity?.validUntil instanceof Date ? data.validity.validUntil.getTime() : null,
		});
	});

export const deleteProviderCredentialFn = createServerFn({ method: "POST" })
	.validator((data: { id: string }) => {
		if (!data?.id?.trim()) throw new Error("Credential id is required.");
		return { id: data.id.trim() };
	})
	.handler(async ({ data }) => {
		const request = getRequest();
		return deleteProviderCredential(request.headers, data.id);
	});

export const updateProviderBookingFn = createServerFn({ method: "POST" })
	.validator(appointmentBookingSchema)
	.handler(async ({ data }): Promise<UpdateMyOsteopathProfileResponse> => {
		const request = getRequest();
		return updateProviderBooking(request.headers, normalizeBookingInput(data));
});

export const updateProviderPaymentFn = createServerFn({ method: "POST" })
	.validator(paymentSchema)
	.handler(async ({ data }): Promise<UpdateMyOsteopathProfileResponse> => {
		const request = getRequest();
		return updateProviderPayment(request.headers, normalizePaymentInput(data));
	});

export const updateProviderProfilePhotoFn = createServerFn({ method: "POST" })
	.validator(profilePhotoSchema)
	.handler(async ({ data }): Promise<{ ok: true; profilePhotoUrl: string | null }> => {
		const request = getRequest();
		return updateProviderProfilePhoto(request.headers, {
			profilePhotoUrl: data.profilePhotoUrl?.trim() || "",
		});
	});
