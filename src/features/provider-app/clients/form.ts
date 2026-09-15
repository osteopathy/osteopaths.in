import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";

const clientBaseFields = {
	name: {
		type: "text",
		label: "Client name",
		required: true,
		minLength: 2,
		placeholder: "e.g. Asha Rao",
	},
	email: {
		type: "text",
		label: "Email",
		placeholder: "you@example.com",
		validator: (value: unknown) => {
			if (!value || String(value).trim() === "") return true;
			return /^\S+@\S+\.\S+$/.test(String(value)) || "Please enter a valid email address.";
		},
	},
	phone: {
		type: "text",
		label: "Phone",
		placeholder: "+91 90000 00000",
	},
	status: {
		type: "native-select",
		label: "Status",
		defaultValue: "active",
		items: [
			{ label: "Active", value: "active" },
			{ label: "Blocked", value: "blocked" },
		],
	},
	internalNotes: {
		type: "textarea",
		label: "Internal notes",
		placeholder: "Add context for future visits",
	},
} satisfies FieldRecord;

export const createClientFields = clientBaseFields;
export const editClientFields = {
	id: { type: "hidden", required: true },
	...clientBaseFields,
	status: {
		...clientBaseFields.status,
		items: [
			{ label: "Active", value: "active" },
			{ label: "Archived", value: "archived" },
			{ label: "Blocked", value: "blocked" },
		],
	},
} satisfies FieldRecord;

export const createClientSchema = defineForm(createClientFields);
export const editClientSchema = defineForm(editClientFields);
export type CreateClientFormValues = (typeof createClientSchema)["~standard"]["types"]["output"];
export type EditClientFormValues = (typeof editClientSchema)["~standard"]["types"]["output"];
