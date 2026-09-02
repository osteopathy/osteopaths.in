import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import {
	getRazorpayRouteConnectionStatus,
	optOutOfRazorpayRoute,
	startRazorpayRouteOnboarding,
} from "./razorpay-connection.server";

export const getRazorpayRouteConnectionStatusFn = createServerFn({ method: "GET" }).handler(() =>
	getRazorpayRouteConnectionStatus(getRequest().headers),
);

export const startRazorpayRouteOnboardingFn = createServerFn({ method: "POST" }).handler(() =>
	startRazorpayRouteOnboarding(getRequest().headers),
);

export const optOutOfRazorpayRouteFn = createServerFn({ method: "POST" }).handler(() =>
	optOutOfRazorpayRoute(getRequest().headers),
);
