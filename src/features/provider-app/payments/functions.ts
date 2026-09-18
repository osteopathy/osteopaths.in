import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { listPayments } from "./server";

const paymentListFiltersSchema = z.object({
	service: z.string().trim().min(1),
	from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
	to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
	status: z.enum(["pending", "captured", "failed", "refunded"]).optional(),
	search: z.string().trim().max(100).optional(),
});

export const listPaymentsFn = createServerFn({ method: "GET" })
	.validator(paymentListFiltersSchema)
	.handler(async ({ data }) => listPayments(getRequest().headers, data.service, data));
