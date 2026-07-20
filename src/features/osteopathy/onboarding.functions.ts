import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { onboardingSubmitSchema } from "./onboarding.form";
import {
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

export const submitOnboardingApplicationFn = createServerFn({ method: "POST" })
	.validator(onboardingSubmitSchema)
	.handler(async ({ data }): Promise<SubmitOnboardingResponse> => {
		const request = getRequest();
		return submitOnboardingApplication(request.headers, data);
	});
