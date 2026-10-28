import { normalizeTimeZone, timeZoneOptions } from "#/lib/time-zone";
import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";
import { addDefaultValues } from "#/components/form/helpers";
import { STUDENT_STAGE_ITEMS } from "./studying-practicing";
import type { ProviderProfileSummary, ProviderAvailabilityMode } from "#/features/osteopathy/types";
import type { ProviderLocationSettings } from "../locations/types";
import { fetchCities, fetchCountries, fetchStates } from "#/lib/geo";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const BOOKING_LIMIT_ITEMS = [
	{ value: "0", label: "Unlimited bookings" },
	...Array.from({ length: 15 }, (_, index) => {
		const count = index + 1;
		return { value: String(count), label: `${count} booking${count === 1 ? "" : "s"}` };
	}),
];

export const feedbackCategoryValues = ["bug_report", "feature_request", "general_feedback"] as const;
export const feedbackCategories = [
	{ value: "bug_report", label: "Bug report" },
	{ value: "feature_request", label: "Feature request" },
	{ value: "general_feedback", label: "General feedback" },
];
export type FeedbackCategory = (typeof feedbackCategoryValues)[number];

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

function feedbackText(label: string, maxLength: number) {
	return (value: unknown) => {
		const text = String(value ?? "").trim();
		if (!text) return `${label} is required.`;
		return text.length <= maxLength || `${label} must be ${maxLength} characters or fewer.`;
	};
}

function feedbackCategory(value: unknown) {
	return feedbackCategoryValues.includes(String(value) as FeedbackCategory) || "Choose a feedback category.";
}

function feedbackScreenshotUrl(value: unknown) {
	const text = String(value ?? "").trim();
	if (!text) return true;
	try {
		const url = new URL(text);
		return (url.protocol === "http:" || url.protocol === "https:") || "Screenshot URL must be valid.";
	} catch {
		return "Screenshot URL must be valid.";
	}
}

export const feedbackFields = {
	category: {
		type: "native-select",
		label: "Category",
		required: true,
		defaultValue: "",
		items: feedbackCategories,
		validator: feedbackCategory,
	},
	title: {
		type: "text",
		label: "Title",
		required: true,
		maxLength: 120,
		placeholder: "A short summary",
		validator: feedbackText("Title", 120),
	},
	description: {
		type: "textarea",
		label: "Description",
		required: true,
		maxLength: 5000,
		placeholder: "Tell us what happened and what you'd like to see.",
		validator: feedbackText("Description", 5000),
	},
	screenshotUrl: {
		type: "uploadthing-image",
		label: "Screenshot",
		endpoint: "feedbackScreenshot",
		accept: "image/png,image/jpeg,image/webp",
		maxFiles: 1,
		maxSize: 10 * 1024 * 1024,
		validator: feedbackScreenshotUrl,
	},
} satisfies FieldRecord;

export const feedbackSchema = defineForm(feedbackFields);

const feedbackSubmissionFields = {
	...feedbackFields,
	routePath: {
		type: "hidden",
		required: true,
		validator: feedbackText("Route", 2048),
	},
	routeContext: {
		type: "hidden",
		validator: (value: unknown) => {
			const text = String(value ?? "").trim();
			return text.length <= 500 || "Context must be 500 characters or fewer.";
		},
	},
} satisfies FieldRecord;

export const feedbackSubmissionSchema = defineForm(feedbackSubmissionFields);
export type FeedbackFormValues = (typeof feedbackSchema)["~standard"]["types"]["output"];
export type FeedbackSubmissionInput = (typeof feedbackSubmissionSchema)["~standard"]["types"]["output"];

export function createFeedbackReference(id: string) {
	return `FBK-${id.toUpperCase()}`;
}

export function getFeedbackCategoryLabel(category: FeedbackCategory) {
	return feedbackCategories.find((item) => item.value === category)?.label ?? category;
}

const publicDetailsFields = {
		visibilityType: {
			type: "native-select",
			label: "Profile visibility",
			required: true,
			items: [
				{ value: "public", label: "Public — searchable and shown at your username" },
				{ value: "unlisted", label: "Unlisted — not searchable, but available at your username" },
				{ value: "private", label: "Private — not found, even by username" },
			],
		},
		identity: {
			username: {
				type: "text",
				label: "Username",
				required: true,
			},
			placeName: {
				type: "text",
				label: "Clinic name",
			},
		},
		isStudying: {
			type: "switch",
			label: "Are you studying?",
			defaultValue: false,
		},
		studentStage: {
			type: "native-select",
			label: "Stage of your training",
			showIf: ["isStudying", "eq", true],
			items: STUDENT_STAGE_ITEMS,
		},
		isPracticing: {
			type: "switch",
			label: "Are you practicing?",
			defaultValue: false,
		},
		practiceContext: {
			type: "native-select",
			label: "Where do you practice?",
			showIf: ["isPracticing", "eq", true],
			// The choices are this Service's own list, filled in by createPublicDetailsFields.
			items: [],
		},
		specializationIds: {
			type: "checkbox-group",
			label: "Specializations",
			description: "Optional. Choose the ones that apply from this Service's list.",
			// The choices are this Service's own list, filled in by createPublicDetailsFields.
			items: [],
		},
		primarySpecialization: {
			type: "text",
			label: "Other specialization",
			placeholder: "Optional, if yours is not in the list",
		},
		description: {
			type: "textarea",
			label: "Bio",
			placeholder: "Write a short bio for clients",
		},
		contact: {
			supportPhone: { type: "text", label: "Support phone", required: true },
			supportEmail: {
				type: "text",
				label: "Support email",
				required: true,
				validator: optionalEmail,
			},
		},
		yearsOfExperience: {
			type: "number",
			label: "Years of experience",
			required: true,
		},
		patientsTreated: {
			type: "text",
			label: "Clients served",
			placeholder: "e.g. 500+",
			description: "A headline figure shown on your public profile.",
		},
} satisfies FieldRecord;

export const publicDetailsSchema = defineForm(publicDetailsFields);
export type PublicDetailsFormValues = (typeof publicDetailsSchema)["~standard"]["types"]["output"];

export function createPublicDetailsFields(profile: ProviderProfileSummary) {
	const fieldsWithServiceLists = {
		...publicDetailsFields,
		practiceContext: { ...publicDetailsFields.practiceContext, items: profile.practiceSettingOptions },
		specializationIds: { ...publicDetailsFields.specializationIds, items: profile.specializationOptions },
	};
	return addDefaultValues(fieldsWithServiceLists, {
		visibilityType: profile.visibilityType,
		identity: {
			username: profile.username,
			placeName: profile.placeName ?? "",
		},
		isStudying: profile.isStudying,
		studentStage: profile.studentStage ?? "",
		isPracticing: profile.isPracticing,
		practiceContext: profile.practiceContext ?? "",
		specializationIds: profile.specializationIds,
		primarySpecialization: profile.primarySpecialization ?? "",
		description: profile.description ?? "",
		contact: {
			supportPhone: profile.supportPhone,
			supportEmail: profile.supportEmail,
		},
		yearsOfExperience: profile.yearsOfExperience,
		patientsTreated: profile.stats.find((stat) => stat.key === "patients_treated")?.value ?? "",
	});
}

const appointmentBookingFields = {
		approvalMode: {
			type: "native-select",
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
			description: "Require customers to verify their phone number with an OTP before a booking is submitted.",
			defaultValue: false,
		},
		bookingDeliveryMode: {
			type: "native-select",
			label: "Where should booking requests be recorded?",
			description: "Platform saves the appointment and is the default. The WhatsApp options open a browser handoff after a booking; they do not send provider notifications.",
			defaultValue: "platform",
			items: [
				{ value: "platform", label: "Platform only" },
				{ value: "wa_redirect", label: "WhatsApp browser handoff only" },
				{ value: "both", label: "Platform and WhatsApp browser handoff" },
			],
		},
		whatsappNumber: {
			type: "text",
			label: "WhatsApp number for booking notifications",
			description: "Each new booking is sent to this number on WhatsApp, and the WhatsApp handoff opens a chat with it. We started it from your support phone; change it if you want bookings on another number. Include the country code, for example +91 98765 43210.",
			placeholder: "+91 98765 43210",
			showIf: [
				[["bookingDeliveryMode", "eq", "wa_redirect"], "or", ["bookingDeliveryMode", "eq", "both"]],
				"or",
				["notifyVia", "eq", "whatsapp"],
			],
			validator: (value) => {
				const digits = String(value ?? "").replace(/\D/g, "");
				if (!digits) return true;
				return digits.length >= 10 && digits.length <= 15 ? true : "Enter a valid WhatsApp number with the country code.";
			},
			validateOn: ["blur", "submit"],
		},
		notifyVia: {
			type: "native-select",
			label: "Notification channel",
			description: "Get a WhatsApp message with the patient's details each time an appointment is booked, sent to the WhatsApp number below. WhatsApp is the channel supported today; SMS and email are not available yet.",
			showIf: ["bookingDeliveryMode", "eq", "platform"],
			defaultValue: "whatsapp",
			items: [
				{ value: "whatsapp", label: "WhatsApp" },
				{ value: "none", label: "None (platform appointment listing only)" },
			],
		},
} satisfies FieldRecord;

export const appointmentBookingSchema = defineForm(appointmentBookingFields);
export type AppointmentBookingFormValues = (typeof appointmentBookingSchema)["~standard"]["types"]["output"];

export function createAppointmentBookingFields(profile: ProviderProfileSummary) {
	return addDefaultValues(appointmentBookingFields, {
		approvalMode: "auto_approve",
		otpVerificationEnabled: profile.bookingVerificationMode === "otp_required",
		bookingDeliveryMode: profile.bookingDeliveryMode === "wa_redirect" ? "wa_redirect" : profile.bookingDeliveryMode === "both" ? "both" : "platform",
		whatsappNumber: profile.whatsappNumber ?? profile.supportPhone ?? "",
		// Only WhatsApp is sent today, so a saved SMS or email choice reads as none.
		notifyVia: profile.notifyVia === "whatsapp" ? "whatsapp" : "none",
	});
}

export const paymentFields = {
	isPaymentCollectionEnabled: {
		type: "switch",
		label: "Enable payment handling",
		description: "Optional. Enable payment handling after your provider account is created.",
	},
	bookingPaymentMode: {
		type: "native-select",
		label: "How should payments be handled?",
		description: "Choose how to handle payments after enabling them in your provider account.",
		items: [
			{ value: "transfer_signal", label: "Payment directly to me" },
			{ value: "platform_collect", label: "Collect through the platform (coming soon)" },
		],
		showIf: ["isPaymentCollectionEnabled", "eq", true],
	},
	defaultTiming: {
		type: "native-select",
		label: "Default payment timing",
		description: "Offerings can override this to after the session individually.",
		disabled: true,
		defaultValue: "before_session",
		items: [
			{ value: "before_session", label: "Before the session" },
		],
	},
	activeProvider: {
		type: "native-select",
		label: "Active payment provider",
		description: "Razorpay is selected as the default. Provider connection is not available yet.",
		disabled: true,
		items: [
			{ value: "razorpay", label: "Razorpay (not connected)" },
		],
	},
	payoutSchedule: {
		type: "native-select",
		label: "Payout schedule",
		items: [
			{ value: "weekly", label: "Weekly (recommended)" },
			{ value: "monthly", label: "Monthly" },
		],
	},
	patientCancellationCutoffMinutes: {
		type: "number",
		label: "Patient cancellation cutoff (minutes)",
		defaultValue: 60,
	},
	noShowRefund: {
		type: "switch",
		label: "Refund no-shows",
		description: "No-shows are not refunded by default.",
	},
} satisfies FieldRecord;

export const paymentSchema = defineForm(paymentFields);
export type PaymentFormValues = (typeof paymentSchema)["~standard"]["types"]["output"];

export function createPaymentFields(profile: ProviderProfileSummary) {
	return addDefaultValues(paymentFields, {
		isPaymentCollectionEnabled: profile.isPaymentCollectionEnabled,
		bookingPaymentMode: profile.bookingPaymentMode === "platform_collect" ? "platform_collect" : "transfer_signal",
		defaultTiming: profile.paymentSettings?.defaultTiming ?? "before_session",
		activeProvider: profile.paymentSettings?.activeProvider ?? "razorpay",
		payoutSchedule: profile.paymentSettings?.payoutSchedule ?? "weekly",
		patientCancellationCutoffMinutes: profile.paymentSettings?.patientCancellationCutoffMinutes ?? 60,
		noShowRefund: profile.paymentSettings?.noShowRefund ?? false,
	});
}

const locationFields = {
		address: {
			type: "fieldset",
			label: "Address",
			fields: {
				street: { type: "text", label: "Street", required: true },
				grp: {
					country: {
						type: "native-select",
						label: "Country",
						required: true,
						items: async () => fetchCountries(),
						linked: () => [
							{ path: "address.state", value: "" },
							{ path: "address.city", value: "" },
						],
					},
					state: {
						type: "native-select",
						label: "State",
						required: true,
						dependsOn: ["address.country"],
						items: async ({ getValue }) => fetchStates(String(getValue("address.country") ?? "")),
						linked: () => [{ path: "address.city", value: "" }],
					},
				},
				grp2: {
					city: {
						type: "native-select",
						label: "City",
						required: true,
						dependsOn: ["address.country", "address.state"],
						items: async ({ getValue }) => fetchCities(
							String(getValue("address.country") ?? ""),
							String(getValue("address.state") ?? ""),
						),
					},
					postalCode: { type: "text", label: "Postal code" },
				},
			},
		},
} satisfies FieldRecord;

export const locationSchema = defineForm(locationFields);
export type LocationFormValues = (typeof locationSchema)["~standard"]["types"]["output"];

export function createLocationFields(profile: ProviderProfileSummary) {
	return addDefaultValues(locationFields, {
		address: {
			street: profile.street,
			grp: {
				country: profile.country ?? "India",
				state: profile.state ?? "",
			},
			grp2: {
				city: profile.city ?? "",
				postalCode: profile.postalCode ?? "",
			},
		},
	});
}

const credentialFields = {
		id: { type: "hidden" },
		title: { type: "text", label: "Achievement or certificate name", required: true },
		description: { type: "textarea", label: "Description" },
		issuerName: { type: "text", label: "Issuer name", required: true },
		issuerUrl: { type: "text", label: "Issuer website", validator: optionalUrl },
		validity: {
			validFrom: { type: "date", label: "Issue date" },
			validUntil: { type: "date", label: "Expiration date" },
		},
		evidenceUrl: {
			type: "uploadthing-file",
			label: "Certificate or license document",
			required: true,
			endpoint: "licenseDocuments",
			accept: "image/*,application/pdf",
			maxFiles: 1,
		},
		isPublic: { type: "checkbox", label: "Show on public profile" },
} satisfies FieldRecord;

export const credentialSchema = defineForm(credentialFields);
export type CredentialFormValues = (typeof credentialSchema)["~standard"]["types"]["output"];

export function createCredentialFields(credential?: ProviderProfileSummary["credentials"][number]) {
	return addDefaultValues(credentialFields, {
		id: credential?.id,
		title: credential?.title ?? "",
		description: credential?.description ?? "",
		issuerName: credential?.issuerName ?? "",
		issuerUrl: credential?.issuerUrl ?? "",
		validity: {
			validFrom: credential?.validFrom ? new Date(credential.validFrom) : undefined,
			validUntil: credential?.validUntil ? new Date(credential.validUntil) : undefined,
		},
		evidenceUrl: credential?.evidenceUrl ?? "",
		isPublic: credential?.isPublic ?? true,
	});
}

function availabilityDateDefault(value?: string) {
	return value ? new Date(`${value}T00:00:00`) : new Date();
}

export function createAvailabilityFields(
	profile: ProviderProfileSummary,
	locationSettings?: ProviderLocationSettings,
): FieldRecord {
	const policy = profile.bookingPolicy;
	const activeLocations = locationSettings?.locations.filter((location) => location.isActive) ?? [];
	const primaryLocation = activeLocations.find((location) => location.isPrimary) ?? activeLocations[0];
	const locationItems = activeLocations.map((location) => ({ value: location.id, label: location.name }));
	const configuredWeeklyHours = (locationSettings?.weeklyWindows.length
		? locationSettings.weeklyWindows
		: profile.weeklyHours.map((slot) => ({ ...slot, locationId: primaryLocation?.id ?? "" })));
	const weeklyHours = configuredWeeklyHours
		.filter((slot) => locationSettings?.mode !== "single" || slot.locationId === primaryLocation?.id)
		.filter((slot) => Boolean(slot && slot.weekday && slot.startTime && slot.endTime));
	const weeklyByDay = Object.fromEntries(
		WEEK_DAYS.map((day) => [
			day.toLowerCase(),
			weeklyHours
				.filter((slot) => slot.weekday === day.slice(0, 3))
				.map((slot) => ({
					locationId: slot.locationId,
					gp: { startTime: slot.startTime, endTime: slot.endTime },
				})),
		]),
	);
	const firstSlot = weeklyHours[0];
	const hasOneSharedSchedule = weeklyHours.length > 0 && weeklyHours.every(
		(slot) => slot.startTime === firstSlot?.startTime && slot.endTime === firstSlot?.endTime,
	) && WEEK_DAYS.every((day) => weeklyHours.filter((slot) => slot.weekday === day).length <= 1);
	const availabilityMode: ProviderAvailabilityMode = hasOneSharedSchedule ? "simple" : "weekly";
	const weekdayLocationDefaults = Object.fromEntries(WEEK_DAYS.map((day) => [
		day.toLowerCase(),
		weeklyHours.find((slot) => slot.weekday === day)?.locationId ?? primaryLocation?.id ?? "",
	]));
	const locationField = (label = "Practice location") => locationSettings?.mode === "multiple"
		? {
			type: "native-select" as const,
			label,
			required: true,
			items: locationItems,
			defaultValue: primaryLocation?.id ?? "",
		}
		: {
			type: "hidden" as const,
			label,
			defaultValue: primaryLocation?.id ?? "",
		};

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
						type: "time",
						label: "Opens at",
						required: true,
						defaultValue: hasOneSharedSchedule ? firstSlot?.startTime ?? profile.opensAt : profile.opensAt,
						slots: { from: "07:00", to: "18:30", interval: 30 },
					},
					closesAt: {
						type: "time",
						label: "Closes at",
						required: true,
						defaultValue: hasOneSharedSchedule ? firstSlot?.endTime ?? profile.closesAt : profile.closesAt,
						slots: { from: "13:00", to: "23:30", interval: 30 },
					},
				},
				workingDays: {
					type: "checkbox-group",
					label: "Working days",
					required: true,
					items: WEEK_DAYS.map((day) => ({ label: day, value: day.slice(0, 3) })),
					defaultValue: Array.from(new Set(weeklyHours.flatMap((slot) => slot.weekday ? [slot.weekday] : []))),
				},
				weekdayLocations: {
					type: "fieldset",
					label: "Practice location by weekday",
					description: "Only selected working days are saved. Each day can use a different Practice location.",
					fields: Object.fromEntries(WEEK_DAYS.map((day) => [
						day.toLowerCase(),
						{
							...locationField(`${day} Practice location`),
							defaultValue: weekdayLocationDefaults[day.toLowerCase()],
						},
					])) as FieldRecord,
				},
			},
		},
		timezone: {
			type: "native-select",
			label: "Timezone",
			required: true,
			defaultValue: normalizeTimeZone(profile.timezone),
			items: () => timeZoneOptions(profile.timezone),
		},
		maxAdvanceBookingDays: {
			type: "number",
			label: "Maximum booking advance (days)",
			description: "How far ahead a Client can request an Appointment.",
			required: true,
			defaultValue: policy.maxAdvanceBookingDays ?? 30,
		},
		minBookingNoticeMinutes: {
			type: "duration",
			label: "Minimum notice before an Appointment",
			description: "The shortest time between a booking request and the Appointment start.",
			required: true,
			min: 0,
			max: 1440,
			interval: 15,
			defaultValue: policy.minimumBookingNoticeMinutes ?? 60,
		},
		maxBookingsPerDay: {
			type: "native-select",
			label: "Maximum bookings per provider-local day",
			description: "Choose 0 for unlimited bookings.",
			required: true,
			defaultValue: String(policy.maxBookingsPerDay ?? 0),
			items: BOOKING_LIMIT_ITEMS,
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
						locationId: locationField(),
						gp: {
							startTime: {
								type: "time",
								label: "Start time",
								slots: { from: "07:00", to: "18:30", interval: 30 },
								defaultValue: "09:00",
							},
							endTime: {
								type: "time",
								label: "End time",
								slots: { from: "13:00", to: "23:30", interval: 30 },
								defaultValue: "17:00",
							},
						},
					},
				},
			}])) as FieldRecord,
		},
		dateOverrides: {
			type: "fieldlist",
			variant: "enhanced",
			label: "Date-specific overrides",
			description: "An override replaces every weekly window for that date. Use Closed all day for a provider-wide closure.",
			defaultValue: (locationSettings?.dateOverrides ?? [])
				.filter((window) => locationSettings?.mode !== "single" || !window.locationId || window.locationId === primaryLocation?.id)
				.map((window) => ({
				date: availabilityDateDefault(window.date),
				locationId: window.locationId,
				disabled: Boolean(window.disabled),
				startTime: window.startTime ?? "09:00",
				endTime: window.endTime ?? "17:00",
			})),
			field: {
				type: "fieldset",
				label: "Date override",
				fields: {
					date: {
						type: "date",
						label: "Date",
						required: true,
						defaultValue: new Date(),
					},
					locationId: {
						...locationField(),
						required: false,
						showIf: ["./disabled", "ne", true],
					},
					disabled: {
						type: "checkbox",
						label: "Closed all day",
						linked: ({ name, value }) => [
							{ path: name.replace(/\.disabled$/, ".startTime"), value: value ? "" : "09:00" },
							{ path: name.replace(/\.disabled$/, ".endTime"), value: value ? "" : "17:00" },
						],
					},
					startTime: {
						type: "time",
						label: "Start time",
						required: true,
						showIf: ["./disabled", "ne", true],
						defaultValue: "09:00",
					},
					endTime: {
						type: "time",
						label: "End time",
						required: true,
						showIf: ["./disabled", "ne", true],
						defaultValue: "17:00",
					},
				},
			},
		},
	};
}

const profilePhotoFields = {
		profilePhotoUrl: {
			type: "uploadthing-image",
			label: "Profile photo",
			description: "This image appears on your public profile.",
			endpoint: "photo",
			accept: "image/*",
			maxFiles: 1,
		},
} satisfies FieldRecord;

export const profilePhotoSchema = defineForm(profilePhotoFields);
export type ProfilePhotoFormValues = (typeof profilePhotoSchema)["~standard"]["types"]["output"];

export function createProfilePhotoFields(profilePhotoUrl: string | null) {
	return addDefaultValues(profilePhotoFields, {
		profilePhotoUrl: profilePhotoUrl ?? "",
	});
}
