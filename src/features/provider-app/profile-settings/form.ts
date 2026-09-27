import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";
import { addDefaultValues } from "#/components/form/helpers";
import type { ProviderProfileSummary, ProviderAvailabilityMode } from "#/features/osteopathy/types";
import type { ProviderLocationSettings } from "../locations/types";
import { fetchCities, fetchCountries, fetchStates } from "#/lib/geo";
import {
	PROVIDER_APP_MODULE_CATALOGUE,
	type ProviderAppPreference,
} from "../navigation";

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
		careerStatus: {
				type: "native-select",
				label: "Current status in osteopathy",
				required: true,
				items: [
					{ value: "student", label: "I am currently studying osteopathy" },
					{ value: "solo_practice", label: "I am practicing solo" },
					{ value: "clinic_or_group", label: "I work as part of a clinic, group, or health firm" },
					{ value: "studying_and_practicing", label: "I am both studying and practicing osteopathy" },
				],
			},
			studentStage: {
				type: "native-select",
				label: "Stage of osteopathy program",
				showIf: [["careerStatus", "eq", "student"], "or", ["careerStatus", "eq", "studying_and_practicing"]],
				items: [
					{ value: "entry_level", label: "Entry level" },
					{ value: "midway", label: "Midway through" },
					{ value: "final_year_internship", label: "Final year/internship" },
					{ value: "postgraduate_specialization", label: "Postgraduate/specialization" },
					{ value: "other", label: "Other" },
				],
			},
			professionalRole: {
				type: "native-select",
				label: "Role in the osteopathy field",
				required: true,
				items: [
					{ value: "practicing_osteopath", label: "Practicing osteopath" },
					{ value: "clinic_owner", label: "Clinic owner" },
					{ value: "multi_location_leader", label: "Leader of a multi-location clinic or group" },
					{ value: "student", label: "Osteopathy student" },
					{ value: "educator_trainer", label: "Educator or trainer" },
					{ value: "retired_osteopath", label: "Retired osteopath" },
					{ value: "other", label: "Other" },
				],
			},
			practiceContext: {
				type: "native-select",
				label: "Practice context",
				showIf: [[["careerStatus", "eq", "solo_practice"], "or", ["careerStatus", "eq", "clinic_or_group"]], "or", ["careerStatus", "eq", "studying_and_practicing"]],
				items: [
					{ value: "solo_private_practice", label: "Solo private practice" },
					{ value: "single_location_clinic", label: "Single-location clinic with multiple practitioners" },
					{ value: "multi_location_clinic_group", label: "Multi-location clinic/group" },
					{ value: "shared_health_space", label: "Shared/co-working health space" },
					{ value: "hospital_medical_center", label: "Hospital/medical center" },
					{ value: "academic_research", label: "Academic or research institution" },
					{ value: "other", label: "Other" },
				],
			},
			practiceModel: {
				type: "radio-group",
				label: "How do you practice?",
				showIf: [[["careerStatus", "eq", "solo_practice"], "or", ["careerStatus", "eq", "clinic_or_group"]], "or", ["careerStatus", "eq", "studying_and_practicing"]],
				items: [
					{ value: "solo", label: "Solo" },
					{ value: "team", label: "As part of a team" },
					{ value: "both", label: "Both" },
				],
			},
			primarySpecialization: {
				type: "text",
				label: "Primary specialization or treatment focus",
				placeholder: "e.g. Sports injury, chronic pain, or women's health",
			},
			patientGroups: {
				type: "checkbox-group",
				label: "Patient groups you serve most frequently",
				items: [
					{ value: "infants_children", label: "Infants and children" },
					{ value: "teens", label: "Teens" },
					{ value: "adults", label: "Adults" },
					{ value: "pregnant_women", label: "Pregnant women" },
					{ value: "seniors", label: "Seniors" },
					{ value: "athletes", label: "Athletes" },
					{ value: "chronic_illness", label: "Chronic illness" },
					{ value: "rehabilitation", label: "Rehabilitation" },
					{ value: "wellness_focused", label: "Wellness-focused" },
					{ value: "first_time_users", label: "First-time osteopathy users" },
					{ value: "other", label: "Other" },
				],
			},
		description: {
			type: "textarea",
			label: "Bio",
			placeholder: "Write a short bio for patients",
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
			label: "Patients treated",
			placeholder: "e.g. 500+",
			description: "A headline figure shown on your public profile.",
		},
} satisfies FieldRecord;

export const publicDetailsSchema = defineForm(publicDetailsFields);
export type PublicDetailsFormValues = (typeof publicDetailsSchema)["~standard"]["types"]["output"];

export function createPublicDetailsFields(profile: ProviderProfileSummary) {
	return addDefaultValues(publicDetailsFields, {
		visibilityType: profile.visibilityType,
		identity: {
			username: profile.username,
			placeName: profile.placeName ?? "",
		},
		careerStatus: profile.careerStatus ?? "",
		studentStage: profile.studentStage ?? "",
		professionalRole: profile.professionalRole ?? "",
		practiceContext: profile.practiceContext ?? "",
		practiceModel: profile.practiceModel ?? "",
		primarySpecialization: profile.primarySpecialization ?? "",
		patientGroups: profile.patientGroups,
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
			description: "Platform saves the appointment. WhatsApp options open a browser handoff after a successful booking; they do not send provider notifications.",
			items: [
				{ value: "platform", label: "Platform only" },
				{ value: "wa_redirect", label: "WhatsApp browser handoff only" },
				{ value: "both", label: "Platform and WhatsApp browser handoff" },
			],
		},
		whatsappNumber: {
			type: "text",
			label: "WhatsApp number",
			description: "Used for the WhatsApp booking handoff and for WhatsApp booking notifications. Include the country code, for example +91 98765 43210.",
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
			description: "Get a WhatsApp message with the patient's details each time an appointment is booked.",
			showIf: ["bookingDeliveryMode", "eq", "platform"],
			defaultValue: "none",
			items: [
				{ value: "none", label: "None (platform appointment listing only)" },
				{ value: "whatsapp", label: "WhatsApp" },
			],
		},
		bookingLink: {
			type: "text",
			label: "Booking link",
			validator: optionalUrl,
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
		notifyVia: profile.notifyVia === "whatsapp" ? "whatsapp" : "none",
		bookingLink: profile.bookingLink ?? "",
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
		googleMapLink: {
			type: "text",
			label: "Google Maps link",
			validator: optionalUrl,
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
		googleMapLink: profile.googleMapLink ?? "",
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
			defaultValue: profile.timezone,
			items: () => {
				try {
					return Intl.supportedValuesOf("timeZone").map((timezone) => ({ value: timezone, label: timezone }));
				} catch {
					return [{ value: "Asia/Kolkata", label: "Asia/Kolkata" }, { value: "UTC", label: "UTC" }];
				}
			},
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

export function createNavigationPreferenceFields(tabs: ProviderAppPreference): FieldRecord {
	const items = PROVIDER_APP_MODULE_CATALOGUE.map(({ id, label }) => ({ value: id, label }));

	return {
		tab1: { type: "native-select", label: "Tab 1", items, defaultValue: tabs[0] },
		tab2: { type: "native-select", label: "Tab 2", items, defaultValue: tabs[1] },
		tab3: { type: "native-select", label: "Tab 3", items, defaultValue: tabs[2] },
	};
}
