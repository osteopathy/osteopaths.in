import { defineForm } from "#/components/form/schema";

export const clientFields = {
	name: {
		type: "text" as const,
		label: "Client name",
		required: true,
		minLength: 2,
		placeholder: "e.g. Asha Rao",
	},
	email: {
		type: "text" as const,
		label: "Email",
		placeholder: "you@example.com",
		validator: (value: unknown) => {
			if (!value || String(value).trim() === "") return true;
			return /^\S+@\S+\.\S+$/.test(String(value)) || "Please enter a valid email address.";
		},
	},
	phone: {
		type: "text" as const,
		label: "Phone",
		placeholder: "+91 90000 00000",
	},
	status: {
		type: "select" as const,
		label: "Status",
		defaultValue: "active",
		items: [
			{ label: "Active", value: "active" },
			{ label: "Blocked", value: "blocked" },
		],
	},
	internalNotes: {
		type: "textarea" as const,
		label: "Internal notes",
		placeholder: "Add context for future visits",
	},
};

export const clientSchema = defineForm(clientFields);

export type ClientFormInput = {
	name: string;
	email?: string;
	phone?: string;
	status?: "active" | "blocked";
	internalNotes?: string;
};
