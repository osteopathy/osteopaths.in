import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createOffering, deleteOffering, listOfferings, updateOffering } from "./server";
import { createOfferingSchema, editOfferingSchema } from "./form";
import { z } from "zod";
const offeringIdSchema = z.object({ id: z.string().trim().min(1) });

export const listOfferingsFn = createServerFn({ method: "GET" }).handler(async () => {
	const request = getRequest();
	return listOfferings(request.headers);
});

export const createOfferingFn = createServerFn({ method: "POST" }).validator(createOfferingSchema).handler(async ({ data }) => {
	const request = getRequest();
	if (!data) {
		throw new Error("Offering data is required.");
	}
	return createOffering(request.headers, data);
});

export const updateOfferingFn = createServerFn({ method: "POST" }).validator(editOfferingSchema).handler(async ({ data }) => {
	const request = getRequest();
	if (!data?.id) {
		throw new Error("Offering id is required.");
	}
	return updateOffering(request.headers, data.id, data);
});

export const deleteOfferingFn = createServerFn({ method: "POST" }).validator(offeringIdSchema).handler(async ({ data }) => deleteOffering(getRequest().headers, data.id));