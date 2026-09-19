import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { getMyServices } from "./my-services.server";
import type { MyServiceEntry } from "./my-services.server";

export const getMyServicesFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<MyServiceEntry[]> => getMyServices(getRequest().headers),
);
