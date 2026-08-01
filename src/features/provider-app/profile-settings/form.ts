import type { FieldRecord } from "#/components/form/config";
import type { ProviderProfileSummary } from "#/features/osteopathy/types";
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

export function createPublicDetailsFields(
	profile: ProviderProfileSummary,
	options: { includeAvailability?: boolean } = {},
): FieldRecord {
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
		location: {
			street: { type: "text", label: "Street", required: true, defaultValue: profile.street },
			city: { type: "text", label: "City", required: true, defaultValue: profile.city },
			state: { type: "text", label: "State", required: true, defaultValue: profile.state },
			postalCode: { type: "text", label: "Postal code", defaultValue: profile.postalCode ?? "" },
			country: { type: "text", label: "Country", required: true, defaultValue: profile.country },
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

	if (options.includeAvailability !== false) {
		Object.assign(fields, {
			links: {
				bookingLink: {
					type: "text",
					label: "Booking link",
					validator: optionalUrl,
					defaultValue: profile.bookingLink ?? "",
				},
				googleMapLink: {
					type: "text",
					label: "Google Maps link",
					validator: optionalUrl,
					defaultValue: profile.googleMapLink ?? "",
				},
			},
			timezone: { type: "text", label: "Timezone", required: true, defaultValue: profile.timezone },
			hours: {
				opensAt: { type: "text", label: "Opens at", required: true, defaultValue: profile.opensAt },
				closesAt: { type: "text", label: "Closes at", required: true, defaultValue: profile.closesAt },
			},
			workingDays: {
				type: "checkbox-group",
				label: "Working days",
				required: true,
				items: WEEK_DAYS.map((day) => ({ label: day, value: day })),
				defaultValue: profile.workingDays,
			},
		});
	}

	return fields;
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
