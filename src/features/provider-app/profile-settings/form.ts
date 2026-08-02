import type { FieldRecord } from "#/components/form/config";
import type { ProviderProfileSummary, ProviderAvailabilityMode } from "#/features/osteopathy/types";
import {
	PROVIDER_APP_MODULE_CATALOGUE,
	type ProviderAppPreference,
} from "../navigation";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function optionalEmail(value: unknown) {
	if (!value || String(value).trim() === "") return true;
	return /^\S+@\S+\.\S+$/.test(String(value)) || "Please enter a valid email address.";
}

function optionalUrl(value: unknown) {
	if (!value || String(value).trim() === "") return true;
	try {
		new URL(String(value));
		return true;
	} catch {
		return "Please enter a valid URL.";
	}
}

export function createPublicDetailsFields(profile: ProviderProfileSummary): FieldRecord {
	const fields: FieldRecord = {
		isPublic: {
			type: "checkbox",
			label: "Public profile visible",
			defaultValue: profile.isPublic,
		},
		identity: {
			username: {
				type: "text",
				label: "Username",
				required: true,
				defaultValue: profile.username,
			},
			placeName: {
				type: "text",
				label: "Clinic name",
				defaultValue: profile.placeName ?? "",
			},
		},
		description: {
			type: "textarea",
			label: "Bio",
			placeholder: "Write a short bio for patients",
			defaultValue: profile.description ?? "",
		},
		contact: {
			supportPhone: { type: "text", label: "Support phone", required: true, defaultValue: profile.supportPhone },
			supportEmail: {
				type: "text",
				label: "Support email",
				required: true,
				validator: optionalEmail,
				defaultValue: profile.supportEmail,
			},
		},
		yearsOfExperience: {
			type: "number",
			label: "Years of experience",
			required: true,
			defaultValue: profile.yearsOfExperience,
		},
	};

	return fields;
}

export function createAppointmentBookingFields(profile: ProviderProfileSummary): FieldRecord {
	return {
		approvalMode: {
			type: "select",
			label: "Appointment approval",
			description: "Appointments are approved automatically for now. Other approval modes are coming soon.",
			defaultValue: "auto_approve",
			disabled: true,
			items: [
				{ value: "auto_approve", label: "Approve appointments automatically" },
				{ value: "manual_approval", label: "Review every appointment request" },
				{ value: "smart_approval", label: "Review first visits, approve repeat visits" },
			],
		},
		otpVerificationEnabled: {
			type: "switch",
			label: "Enable OTP verification",
			description: "OTP verification is coming soon. WhatsApp redirect currently works without OTP.",
			defaultValue: false,
			disabled: true,
		},
		bookingDeliveryMode: {
			type: "select",
			label: "How should booking details reach you?",
			description: "For now, patients are redirected to the phone number you provide on WhatsApp at no charge.",
			defaultValue: "wa_redirect",
			items: [
				{ value: "wa_redirect", label: "WhatsApp redirect (default)" },
				{ value: "platform_notify", label: "Automated message from platform (coming soon)", disabled: true },
			],
		},
		isPaymentCollectionEnabled: {
			type: "switch",
			label: "Enable payment collection",
			description: "Payment collection is coming soon. Booking requests will continue through your selected notification flow.",
			defaultValue: profile.isPaymentCollectionEnabled,
			disabled: true,
		},
		notifyVia: {
			type: "select",
			label: "Notification channel",
			description: "Used when booking delivery is set to platform notification.",
			showIf: ["bookingDeliveryMode", "eq", "platform_notify"],
			defaultValue: profile.notifyVia,
			items: [
				{ value: "whatsapp", label: "WhatsApp" },
				{ value: "sms", label: "SMS" },
				{ value: "both", label: "WhatsApp and SMS" },
			],
		},
		bookingLink: {
			type: "text",
			label: "Booking link",
			validator: optionalUrl,
			defaultValue: profile.bookingLink ?? "",
		},
	};
}

export function createLocationFields(profile: ProviderProfileSummary): FieldRecord {
	return {
		address: {
			street: { type: "text", label: "Street", required: true, defaultValue: profile.street },
			city: { type: "text", label: "City", required: true, defaultValue: profile.city },
			state: { type: "text", label: "State", required: true, defaultValue: profile.state },
			postalCode: { type: "text", label: "Postal code", defaultValue: profile.postalCode ?? "" },
			country: { type: "text", label: "Country", required: true, defaultValue: profile.country },
		},
		googleMapLink: {
			type: "text",
			label: "Google Maps link",
			validator: optionalUrl,
			defaultValue: profile.googleMapLink ?? "",
		},
	};
}

export function createCredentialFields(credential?: ProviderProfileSummary["credentials"][number]): FieldRecord {
	return {
		title: { type: "text", label: "Achievement or certificate name", required: true, defaultValue: credential?.title ?? "" },
		description: { type: "textarea", label: "Description", defaultValue: credential?.description ?? "" },
		issuerName: { type: "text", label: "Issuer name", required: true, defaultValue: credential?.issuerName ?? "" },
		issuerUrl: { type: "text", label: "Issuer website", validator: optionalUrl, defaultValue: credential?.issuerUrl ?? "" },
		validity: {
			validFrom: { type: "date", label: "Issue date", defaultValue: credential?.validFrom ? new Date(credential.validFrom) : undefined },
			validUntil: { type: "date", label: "Expiration date", defaultValue: credential?.validUntil ? new Date(credential.validUntil) : undefined },
		},
		evidenceUrl: {
			type: "uploadthing-file",
			label: "Certificate or license document",
			required: true,
			endpoint: "licenseDocuments",
			accept: "image/*,application/pdf",
			maxFiles: 1,
			defaultValue: credential?.evidenceUrl ?? "",
		},
		isPublic: { type: "checkbox", label: "Show on public profile", defaultValue: credential?.isPublic ?? true },
	};
}

export function createAvailabilityFields(profile: ProviderProfileSummary): FieldRecord {
	const weeklyHours = profile.weeklyHours.filter((slot) => Boolean(
		slot && slot.weekday && slot.startTime && slot.endTime,
	));
	const weeklyByDay = Object.fromEntries(
		WEEK_DAYS.map((day) => [
			day.toLowerCase(),
			weeklyHours
				.filter((slot) => slot.weekday === day.slice(0, 3))
				.map((slot) => ({ gp: { startTime: slot.startTime, endTime: slot.endTime } })),
		]),
	);
	const firstSlot = weeklyHours[0];
	const hasOneSharedSchedule = weeklyHours.length > 0 && weeklyHours.every(
		(slot) => slot.startTime === firstSlot?.startTime && slot.endTime === firstSlot?.endTime,
	);
	const availabilityMode: ProviderAvailabilityMode = hasOneSharedSchedule ? "simple" : "weekly";

	return {
		availabilityMode: {
			type: "radio-group",
			label: "Availability setup",
			required: true,
			defaultValue: availabilityMode,
			items: [
				{ label: "Simple: same hours on selected days", value: "simple" },
				{ label: "Detailed: weekday-wise schedule", value: "weekly" },
			],
		},
		simpleAvailability: {
			type: "fieldset",
			showIf: ["availabilityMode", "eq", "simple"],
			fields: {
				gp: {
					opensAt: {
						type: "select",
						label: "Opens at",
						required: true,
						defaultValue: profile.opensAt,
						items: Array.from({ length: 12 }).flatMap((_, index) => ([`${index + 7}:00`, `${index + 7}:30`])).map((time) => ({ label: time, value: time })),
					},
					closesAt: {
						type: "select",
						label: "Closes at",
						required: true,
						defaultValue: profile.closesAt,
						items: Array.from({ length: 12 }).flatMap((_, index) => ([`${index + 13}:00`, `${index + 13}:30`])).map((time) => ({ label: time, value: time })),
					},
				},
				workingDays: {
					type: "checkbox-group",
					label: "Working days",
					required: true,
					items: WEEK_DAYS.map((day) => ({ label: day, value: day.slice(0, 3) })),
					defaultValue: profile.workingDays,
				},
			},
		},
		timezone: {
			type: "select",
			label: "Timezone",
			required: true,
			defaultValue: profile.timezone,
			items: () => {
				try {
					return Intl.supportedValuesOf("timeZone").map((timezone) => ({ value: timezone, label: timezone }));
				} catch {
					return [{ value: "Asia/Kolkata", label: "Asia/Kolkata" }, { value: "UTC", label: "UTC" }];
				}
			},
		},
		weekly: {
			type: "fieldset",
			label: "Weekly availability",
			showIf: ["availabilityMode", "eq", "weekly"],
			fields: Object.fromEntries(WEEK_DAYS.map((day) => [day.toLowerCase(), {
				type: "fieldlist",
				variant: "enhanced",
				label: `${day} hours`,
				defaultValue: weeklyByDay[day.toLowerCase()],
				field: {
					type: "fieldset",
					fields: {
						gp: {
							startTime: {
								type: "select",
								label: "Start time",
								items: Array.from({ length: 12 }).flatMap((_, index) => ([`${index + 7}:00`, `${index + 7}:30`])).map((time) => ({ label: time, value: time })),
								defaultValue: "09:00",
							},
							endTime: {
								type: "select",
								label: "End time",
								items: Array.from({ length: 12 }).flatMap((_, index) => ([`${index + 13}:00`, `${index + 13}:30`])).map((time) => ({ label: time, value: time })),
								defaultValue: "17:00",
							},
						},
					},
				},
			}])) as FieldRecord,
		},
	};
}

export function createProfilePhotoFields(profilePhotoUrl: string | null): FieldRecord {
	return {
		profilePhotoUrl: {
			type: "uploadthing-image",
			label: "Profile photo",
			description: "This image appears on your public profile.",
			endpoint: "photo",
			accept: "image/*",
			maxFiles: 1,
			defaultValue: profilePhotoUrl ?? "",
		},
	};
}

export function createNavigationPreferenceFields(tabs: ProviderAppPreference): FieldRecord {
	const items = PROVIDER_APP_MODULE_CATALOGUE.map(({ id, label }) => ({ value: id, label }));

	return {
		tab1: { type: "select", label: "Tab 1", items, defaultValue: tabs[0] },
		tab2: { type: "select", label: "Tab 2", items, defaultValue: tabs[1] },
		tab3: { type: "select", label: "Tab 3", items, defaultValue: tabs[2] },
	};
}
