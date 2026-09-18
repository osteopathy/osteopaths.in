import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { onboardingSchema } from "./onboarding.form";

import {
	getOnboardingPrefill,
	getOnboardingStatus,
	submitOnboardingApplication
} from "./onboarding.server";
import type { OnboardingPrefillResponse, OnboardingStatusResponse, SubmitOnboardingResponse } from "./types";

const onboardingStatusRequestSchema = z.object({ service: z.string().trim().min(1) });

export const getOnboardingStatusFn = createServerFn({ method: "GET" })
	.validator(onboardingStatusRequestSchema)
	.handler(async ({ data }): Promise<OnboardingStatusResponse> => {
		const request = getRequest();
		return getOnboardingStatus(request.headers, data.service);
	});

export const getOnboardingPrefillFn = createServerFn({ method: "GET" })
	.validator(onboardingStatusRequestSchema)
	.handler(async ({ data }): Promise<OnboardingPrefillResponse> => {
		const request = getRequest();
		return getOnboardingPrefill(request.headers, data.service);
	});

export const submitOnboardingApplicationFn = createServerFn({ method: "POST" })
	.validator(onboardingSchema)
	.handler(async ({ data }): Promise<SubmitOnboardingResponse> => {
		const request = getRequest();
		return submitOnboardingApplication(request.headers, data);
	});
