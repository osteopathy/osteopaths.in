import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { withServiceSlug } from "../with-service-slug";
import { socialLinkSchema, videoTestimonialSchema, writtenTestimonialSchema } from "./form";
import {
	deleteSocialLink,
	deleteTestimonial,
	getProviderContent,
	moveSocialLink,
	upsertSocialLink,
	upsertTestimonial,
	type ProviderContent,
} from "./server";
import { firstUploadUrl } from "./validation";

const serviceSchema = z.object({ service: z.string().trim().min(1) });
const idSchema = z.object({ service: z.string().trim().min(1), id: z.string().trim().min(1) });

export const getProviderContentFn = createServerFn({ method: "GET" })
	.validator(serviceSchema)
	.handler(async ({ data }): Promise<ProviderContent> => getProviderContent(getRequest().headers, data.service));

export const upsertWrittenTestimonialFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(writtenTestimonialSchema))
	.handler(async ({ data }) =>
		upsertTestimonial(getRequest().headers, data.service, {
			id: data.data.id || undefined,
			kind: "text",
			patientName: data.data.patientName,
			patientPhoto: firstUploadUrl(data.data.patientPhoto),
			message: data.data.message,
		}),
	);

export const upsertVideoTestimonialFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(videoTestimonialSchema))
	.handler(async ({ data }) =>
		upsertTestimonial(getRequest().headers, data.service, {
			id: data.data.id || undefined,
			kind: "video",
			patientName: data.data.patientName,
			videoUrl: firstUploadUrl(data.data.videoUrl),
		}),
	);

export const deleteTestimonialFn = createServerFn({ method: "POST" })
	.validator(idSchema)
	.handler(async ({ data }) => deleteTestimonial(getRequest().headers, data.service, data.id));

export const upsertSocialLinkFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(socialLinkSchema))
	.handler(async ({ data }) =>
		upsertSocialLink(getRequest().headers, data.service, {
			id: data.data.id || undefined,
			platform: data.data.platform,
			url: data.data.url,
		}),
	);

export const deleteSocialLinkFn = createServerFn({ method: "POST" })
	.validator(idSchema)
	.handler(async ({ data }) => deleteSocialLink(getRequest().headers, data.service, data.id));

export const moveSocialLinkFn = createServerFn({ method: "POST" })
	.validator(idSchema.extend({ direction: z.enum(["up", "down"]) }))
	.handler(async ({ data }) => moveSocialLink(getRequest().headers, data.service, data.id, data.direction));
