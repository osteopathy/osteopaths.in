import { defineForm } from "#/components/form/schema";

export const onboardingSubmitSchema = defineForm({
	fullName: {
		type: "text",
		label: "full name",
		required: true,
		minLength: 2
	},
	email: {
		type: "text",
		label: "email",
		validator: (value) => {
			if (!value) return true;
			return /.+@.+\..+/.test(String(value)) || "Please enter a valid email.";
		}
	},
	phone: {
		type: "text",
		label: "phone",
		required: true,
		minLength: 7
	},
	username: {
		type: "text",
		label: "username",
		minLength: 3
	},
	description: {
		type: "textarea",
		label: "description",
		maxLength: 2000
	},
	yearsOfExperience: {
		type: "number",
		label: "years of experience",
		validator: (value) => {
			if (value === undefined || value === null || value === "") return true;
			const numeric = Number(value);
			if (Number.isNaN(numeric)) return "Years of experience must be a number.";
			return numeric >= 0 || "Years of experience cannot be negative.";
		}
	},
	clinicName: {
		type: "text",
		label: "clinic name"
	},
	clinicCity: {
		type: "text",
		label: "clinic city"
	},
	clinicState: {
		type: "text",
		label: "clinic state"
	},
	consent: {
		type: "checkbox",
		label: "consent",
		required: true,
		validator: (value) => value === true || "Consent is required."
	}
} as const);

export type OnboardingSubmitPayload =
	(typeof onboardingSubmitSchema)["~standard"]["types"]["output"];
