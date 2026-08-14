import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";
import { PAGE_CONTENT_LIMITS } from "./constants";

const boundedText = (label: string, limit: number) => (value: unknown) => {
	const text = String(value ?? "").trim();
	return text.length <= limit || `${label} must be ${limit.toLocaleString()} characters or fewer.`;
};

export const providerPageContentFields = {
	about: {
		type: "textarea",
		label: "About",
		maxLength: PAGE_CONTENT_LIMITS.about,
		placeholder: "Tell clients what makes your practice and experience distinctive.",
		validator: boundedText("About", PAGE_CONTENT_LIMITS.about),
	},
	approach: {
		type: "textarea",
		label: "Approach",
		maxLength: PAGE_CONTENT_LIMITS.approach,
		placeholder: "Describe how you work with clients.",
		validator: boundedText("Approach", PAGE_CONTENT_LIMITS.approach),
	},
	faqs: {
		type: "fieldlist",
		label: "Frequently asked questions",
		description: "Add up to 10 complete questions and answers. Use the arrows to set their public order.",
		maxLength: PAGE_CONTENT_LIMITS.faqs,
		field: {
			type: "fieldset",
			fields: {
				question: {
					type: "text",
					label: "Question",
					required: true,
					maxLength: PAGE_CONTENT_LIMITS.question,
					validator: boundedText("Question", PAGE_CONTENT_LIMITS.question),
				},
				answer: {
					type: "textarea",
					label: "Answer",
					required: true,
					maxLength: PAGE_CONTENT_LIMITS.answer,
					validator: boundedText("Answer", PAGE_CONTENT_LIMITS.answer),
				},
			},
		},
	},
} satisfies FieldRecord;

export const providerPageContentSchema = defineForm(providerPageContentFields);
export type ProviderPageContentFormValues = (typeof providerPageContentSchema)["~standard"]["types"]["output"];
