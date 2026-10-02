import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import type { ActivityEntry } from "./build";
import { getActivityLog } from "./server";

export const getActivityLogFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: z.string().trim().min(1) }))
	.handler(async ({ data }): Promise<ActivityEntry[]> => getActivityLog(getRequest().headers, data.service));
