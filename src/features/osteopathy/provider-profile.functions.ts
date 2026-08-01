import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import {
	getMyOsteopathProfile,
	getProviderProfileSummary,
	updateMyOsteopathProfile,
	updateProviderProfilePhoto,
	updateProviderPublicDetails,
} from "./provider-profile.server";
import type {
	MyOsteopathProfileResponse,
	ProviderProfileSummary,
	UpdateMyOsteopathProfileInput,
	UpdateMyOsteopathProfileResponse,
	UpdateProviderProfilePhotoInput,
	UpdateProviderPublicDetailsInput,
} from "./types";

function normalizeUpdateInput(data: UpdateMyOsteopathProfileInput): UpdateMyOsteopathProfileInput {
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
		isPublic: Boolean(data.isPublic),
		username: data.username.trim(),
		placeName: data.placeName?.trim() || "",
		description: data.description?.trim() || "",
		street: data.street.trim(),
		city: data.city.trim(),
		state: data.state.trim(),
		postalCode: data.postalCode?.trim() || "",
		country: data.country.trim(),
		supportPhone: data.supportPhone.trim(),
		supportEmail: data.supportEmail.trim(),
		bookingLink: data.bookingLink?.trim() || "",
		googleMapLink: data.googleMapLink?.trim() || "",
		timezone: data.timezone.trim(),
		opensAt: data.opensAt.trim(),
		closesAt: data.closesAt.trim(),
		workingDays,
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
	.validator((data: UpdateProviderPublicDetailsInput) => normalizeUpdateInput(data))
	.handler(async ({ data }): Promise<UpdateMyOsteopathProfileResponse> => {
		const request = getRequest();
		return updateProviderPublicDetails(request.headers, data);
	});

export const updateProviderProfilePhotoFn = createServerFn({ method: "POST" })
	.validator((data: UpdateProviderProfilePhotoInput) => ({
		profilePhotoUrl: data?.profilePhotoUrl?.trim() || "",
	}))
	.handler(async ({ data }): Promise<{ ok: true; profilePhotoUrl: string | null }> => {
		const request = getRequest();
		return updateProviderProfilePhoto(request.headers, data);
	});
