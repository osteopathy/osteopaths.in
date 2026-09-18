import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createOffering, deleteOffering, listOfferings, updateOffering } from "./server";
import { createOfferingSchema, editOfferingSchema } from "./form";
import { withServiceSlug } from "../with-service-slug";
import { z } from "zod";
const serviceSlugSchema = z.string().trim().min(1);
const offeringIdSchema = z.object({ service: serviceSlugSchema, id: z.string().trim().min(1) });

export const listOfferingsFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: serviceSlugSchema }))
	.handler(async ({ data }) => {
		const request = getRequest();
		return listOfferings(request.headers, data.service);
	});

export const createOfferingFn = createServerFn({ method: "POST" }).validator(withServiceSlug(createOfferingSchema)).handler(async ({ data }) => {
	const request = getRequest();
	if (!data.data) {
		throw new Error("Offering data is required.");
	}
	return createOffering(request.headers, data.service, data.data);
});

export const updateOfferingFn = createServerFn({ method: "POST" }).validator(withServiceSlug(editOfferingSchema)).handler(async ({ data }) => {
	const request = getRequest();
	if (!data.data?.id) {
		throw new Error("Offering id is required.");
	}
	return updateOffering(request.headers, data.service, data.data.id, data.data);
});

export const deleteOfferingFn = createServerFn({ method: "POST" }).validator(offeringIdSchema).handler(async ({ data }) => deleteOffering(getRequest().headers, data.service, data.id));
