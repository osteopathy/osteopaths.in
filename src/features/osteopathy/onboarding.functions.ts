import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { onboardingSchema } from "./onboarding.form";
import { auth } from "#/lib/auth";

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
	.validator(onboardingSchema)
	.handler(async ({ data }): Promise<SubmitOnboardingResponse> => {
		const request = getRequest();
		return submitOnboardingApplication(request.headers, data);
	});

export const setOnboardingPasswordFn = createServerFn({ method: "POST" })
	.validator(z.object({ newPassword: z.string().min(8) }))
	.handler(async ({ data }) => {
		const request = getRequest();
		return auth.api.setPassword({
			headers: request.headers,
			body: data,
		});
	});
