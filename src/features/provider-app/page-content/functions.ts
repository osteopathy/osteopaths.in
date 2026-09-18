import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import {
	getProviderPageContentEditorData,
	previewProviderPageContent,
	revertProviderPageContent,
	saveProviderPageContent,
} from "./server";
import { providerPageContentSchema } from "./form";
import { withServiceSlug } from "../with-service-slug";

const serviceSlugSchema = z.string().trim().min(1);
const revisionSchema = z.object({ service: serviceSlugSchema, revisionId: z.string().trim().min(1) });

export const getProviderPageContentEditorFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: serviceSlugSchema }))
	.handler(({ data }) => getProviderPageContentEditorData(getRequest().headers, data.service));

export const previewProviderPageContentFn = createServerFn({ method: "GET" })
	.validator(revisionSchema)
	.handler(({ data }) => previewProviderPageContent(getRequest().headers, data.service, data.revisionId));

export const saveProviderPageContentFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(providerPageContentSchema))
	.handler(({ data }) => saveProviderPageContent(getRequest().headers, data.service, data.data));

export const revertProviderPageContentFn = createServerFn({ method: "POST" })
	.validator(revisionSchema)
	.handler(({ data }) => revertProviderPageContent(getRequest().headers, data.service, data.revisionId));
