import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { getProviderAnalytics } from "./server";

const analyticsRangeSchema = z.object({
	service: z.string().trim().min(1),
	from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
	to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const getProviderAnalyticsFn = createServerFn({ method: "GET" })
	.validator(analyticsRangeSchema)
	.handler(async ({ data }) => getProviderAnalytics(getRequest().headers, data.service, data));
