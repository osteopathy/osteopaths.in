import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { deactivatePracticeLocation, getProviderLocationSettings, reactivatePracticeLocation, savePracticeLocation, setAppointmentLocationMode, setPrimaryPracticeLocation } from "./server";
import { practiceLocationSchema } from "./form";

const id = z.object({ locationId: z.string().min(1) });

export const getProviderLocationSettingsFn = createServerFn({ method: "GET" }).handler(() => getProviderLocationSettings(getRequest().headers));
export const setAppointmentLocationModeFn = createServerFn({ method: "POST" }).validator(z.object({ mode: z.enum(["single", "multiple"]) })).handler(({ data }) => setAppointmentLocationMode(getRequest().headers, data.mode));
export const savePracticeLocationFn = createServerFn({ method: "POST" }).validator(practiceLocationSchema).handler(({ data }) => savePracticeLocation(getRequest().headers, data));
export const setPrimaryPracticeLocationFn = createServerFn({ method: "POST" }).validator(id).handler(({ data }) => setPrimaryPracticeLocation(getRequest().headers, data.locationId));
export const deactivatePracticeLocationFn = createServerFn({ method: "POST" }).validator(id).handler(({ data }) => deactivatePracticeLocation(getRequest().headers, data.locationId));
export const reactivatePracticeLocationFn = createServerFn({ method: "POST" }).validator(id).handler(({ data }) => reactivatePracticeLocation(getRequest().headers, data.locationId));
