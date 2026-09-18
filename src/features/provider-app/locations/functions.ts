import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { deactivatePracticeLocation, getProviderLocationSettings, reactivatePracticeLocation, savePracticeLocation, setAppointmentLocationMode, setPrimaryPracticeLocation } from "./server";
import { practiceLocationSchema } from "./form";
import { withServiceSlug } from "../with-service-slug";

const serviceSlugSchema = z.string().trim().min(1);
const id = z.object({ service: serviceSlugSchema, locationId: z.string().min(1) });

export const getProviderLocationSettingsFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: serviceSlugSchema }))
	.handler(({ data }) => getProviderLocationSettings(getRequest().headers, data.service));
export const setAppointmentLocationModeFn = createServerFn({ method: "POST" }).validator(z.object({ service: serviceSlugSchema, mode: z.enum(["single", "multiple"]) })).handler(({ data }) => setAppointmentLocationMode(getRequest().headers, data.service, data.mode));
export const savePracticeLocationFn = createServerFn({ method: "POST" }).validator(withServiceSlug(practiceLocationSchema)).handler(({ data }) => savePracticeLocation(getRequest().headers, data.service, data.data));
export const setPrimaryPracticeLocationFn = createServerFn({ method: "POST" }).validator(id).handler(({ data }) => setPrimaryPracticeLocation(getRequest().headers, data.service, data.locationId));
export const deactivatePracticeLocationFn = createServerFn({ method: "POST" }).validator(id).handler(({ data }) => deactivatePracticeLocation(getRequest().headers, data.service, data.locationId));
export const reactivatePracticeLocationFn = createServerFn({ method: "POST" }).validator(id).handler(({ data }) => reactivatePracticeLocation(getRequest().headers, data.service, data.locationId));
