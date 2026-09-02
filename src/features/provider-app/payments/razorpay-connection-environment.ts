export type RazorpayRouteEnvironment = "test" | "live";

/** Deliberately fail closed: only the exact live marker can select live credentials. */
export function getRazorpayRouteEnvironment(env: Record<string, string | undefined>): RazorpayRouteEnvironment {
	return env.RAZORPAY_ENVIRONMENT === "live" ? "live" : "test";
}
