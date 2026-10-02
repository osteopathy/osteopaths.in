import type { FieldRecord } from "#/components/form/config";
import { addDefaultValues } from "#/components/form/helpers";
import { defineForm } from "#/components/form/schema";
import type { ProviderContent } from "./server";
import { isHttpUrl } from "./validation";

const writtenTestimonialFields = {
	id: { type: "hidden" },
	patientName: { type: "text", label: "Client's name", required: true, placeholder: "e.g. Anjali Mehta" },
	patientPhoto: { type: "uploadthing-image", label: "Client's photo", endpoint: "photo", accept: "image/*", maxFiles: 1 },
	message: { type: "textarea", label: "What the client said", required: true, placeholder: "What did the client say about their experience?" },
} satisfies FieldRecord;

const videoTestimonialFields = {
	id: { type: "hidden" },
	patientName: { type: "text", label: "Client's name", required: true, placeholder: "e.g. Anjali Mehta" },
	videoUrl: { type: "uploadthing-video", label: "Testimonial video", required: true, endpoint: "testimonialVideo", accept: "video/*", maxFiles: 1 },
} satisfies FieldRecord;

const socialLinkFields = {
	id: { type: "hidden" },
	platform: {
		type: "native-select",
		label: "Platform",
		required: true,
		defaultValue: "instagram",
		items: [
			{ value: "instagram", label: "Instagram" },
			{ value: "facebook", label: "Facebook" },
			{ value: "linkedin", label: "LinkedIn" },
		],
	},
	url: {
		type: "text",
		label: "Link",
		required: true,
		placeholder: "https://instagram.com/yourclinic",
		validator: (value: unknown) => isHttpUrl(String(value ?? "")) || "Enter a full link starting with https://.",
	},
} satisfies FieldRecord;

export const writtenTestimonialSchema = defineForm(writtenTestimonialFields);
export const videoTestimonialSchema = defineForm(videoTestimonialFields);
export const socialLinkSchema = defineForm(socialLinkFields);

type Testimonial = ProviderContent["testimonials"][number];

export function createWrittenTestimonialFields(testimonial?: Testimonial) {
	return addDefaultValues(writtenTestimonialFields, {
		id: testimonial?.id,
		patientName: testimonial?.patientName ?? "",
		patientPhoto: testimonial?.patientPhoto ?? "",
		message: testimonial?.message ?? "",
	});
}

export function createVideoTestimonialFields(testimonial?: Testimonial) {
	return addDefaultValues(videoTestimonialFields, {
		id: testimonial?.id,
		patientName: testimonial?.patientName ?? "",
		videoUrl: testimonial?.videoUrl ?? "",
	});
}

export function createSocialLinkFields(link?: ProviderContent["socialLinks"][number]) {
	return addDefaultValues(socialLinkFields, {
		id: link?.id,
		platform: link?.platform ?? "instagram",
		url: link?.url ?? "",
	});
}
