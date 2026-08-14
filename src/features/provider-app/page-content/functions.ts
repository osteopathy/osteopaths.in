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

const revisionSchema = z.object({ revisionId: z.string().trim().min(1) });

export const getProviderPageContentEditorFn = createServerFn({ method: "GET" })
	.handler(() => getProviderPageContentEditorData(getRequest().headers));

export const previewProviderPageContentFn = createServerFn({ method: "GET" })
	.validator(revisionSchema)
	.handler(({ data }) => previewProviderPageContent(getRequest().headers, data.revisionId));

export const saveProviderPageContentFn = createServerFn({ method: "POST" })
	.validator(providerPageContentSchema)
	.handler(({ data }) => saveProviderPageContent(getRequest().headers, data));

export const revertProviderPageContentFn = createServerFn({ method: "POST" })
	.validator(revisionSchema)
	.handler(({ data }) => revertProviderPageContent(getRequest().headers, data.revisionId));
