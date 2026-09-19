import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

import {
	getOnboardingFormConfig,
	getOnboardingStatus,
	submitOnboardingApplication
} from "./onboarding.server";
import type { OnboardingStatusResponse, SubmitOnboardingResponse } from "./types";

export const getOnboardingStatusFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<OnboardingStatusResponse> => {
		const request = getRequest();
		return getOnboardingStatus(request.headers);
	}
);

export const getOnboardingFormConfigFn = createServerFn({ method: "GET" }).handler(
	async () => getOnboardingFormConfig()
);

// Validation happens in `submitOnboardingApplication`, because which fields are
// hidden (and their defaults) depends on the Service's stored configuration.
export const submitOnboardingApplicationFn = createServerFn({ method: "POST" })
	.validator((data: Record<string, unknown>) => data)
	.handler(async ({ data }): Promise<SubmitOnboardingResponse> => {
		const request = getRequest();
		return submitOnboardingApplication(request.headers, data);
	});
