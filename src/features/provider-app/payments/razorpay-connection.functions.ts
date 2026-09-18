import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import {
	getRazorpayRouteConnectionStatus,
	optOutOfRazorpayRoute,
	startRazorpayRouteOnboarding,
} from "./razorpay-connection.server";

const serviceSlugRequestSchema = z.object({ service: z.string().trim().min(1) });

export const getRazorpayRouteConnectionStatusFn = createServerFn({ method: "GET" })
	.validator(serviceSlugRequestSchema)
	.handler(({ data }) => getRazorpayRouteConnectionStatus(getRequest().headers, data.service));

export const startRazorpayRouteOnboardingFn = createServerFn({ method: "POST" })
	.validator(serviceSlugRequestSchema)
	.handler(({ data }) => startRazorpayRouteOnboarding(getRequest().headers, data.service));

export const optOutOfRazorpayRouteFn = createServerFn({ method: "POST" })
	.validator(serviceSlugRequestSchema)
	.handler(({ data }) => optOutOfRazorpayRoute(getRequest().headers, data.service));
