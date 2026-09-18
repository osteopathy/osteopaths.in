import { createServerFn } from "@tanstack/react-start";
import {
	getOsteopathDirectory,
	getOsteopathProfileByUsername
} from "./directory.server";
import type {
	OsteopathDirectoryFilters,
	OsteopathDirectoryResponse,
	OsteopathProfileResponse
} from "./types";
export {
	getPublicArticlesFn,
	getPublicArticleByIdFn,
	getPublicArticleBySlugFn,
} from "./public-articles.functions";

export const getOsteopathDirectoryFn = createServerFn({ method: "GET" })
	.validator((data: OsteopathDirectoryFilters & { service: string }) => {
		if (!data?.service?.trim()) {
			throw new Error("Service slug is required");
		}

		return {
			service: data.service.trim(),
			q: data?.q,
			country: data?.country,
			state: data?.state,
			city: data?.city,
			page: data?.page,
			pageSize: data?.pageSize
		};
	})
	.handler(async ({ data }): Promise<OsteopathDirectoryResponse> => {
		const { service, ...filters } = data;
		return getOsteopathDirectory(service, filters);
	});

export const getOsteopathProfileByUsernameFn = createServerFn({ method: "GET" })
	.validator((data: { username: string }) => {
		if (!data?.username?.trim()) {
			throw new Error("Username is required");
		}

		return { username: data.username.trim() };
	})
	.handler(async ({ data }): Promise<OsteopathProfileResponse | null> => {
		return getOsteopathProfileByUsername(data.username);
	});
