import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import {
	getCommunityMembership,
	leaveCommunity,
	listCommunityMessages,
	rejoinCommunity,
	sendCommunityMessage,
} from "./server";

const requireId = (data: unknown, key: string) => {
	const value = data && typeof data === "object" ? (data as Record<string, unknown>)[key] : undefined;
	if (typeof value !== "string" || !value.trim()) throw new Error(`${key} is required.`);
	return value.trim();
};

export const getCommunityMembershipFn = createServerFn({ method: "GET" }).handler(({ data }) =>
	getCommunityMembership(getRequest().headers, requireId(data, "service")),
);
export const listCommunityMessagesFn = createServerFn({ method: "GET" }).handler(({ data }) =>
	listCommunityMessages(getRequest().headers, requireId(data, "service")),
);
export const sendCommunityMessageFn = createServerFn({ method: "POST" }).handler(({ data }) => {
	const service = requireId(data, "service");
	const body = data && typeof data === "object" ? (data as Record<string, unknown>).body : undefined;
	if (typeof body !== "string") throw new Error("body is required.");
	const clientMessageId = data && typeof data === "object" && typeof (data as Record<string, unknown>).clientMessageId === "string"
		? ((data as Record<string, unknown>).clientMessageId as string).trim() || undefined
		: undefined;
	return sendCommunityMessage(getRequest().headers, service, { body, clientMessageId });
});
export const leaveCommunityFn = createServerFn({ method: "POST" }).handler(({ data }) =>
	leaveCommunity(getRequest().headers, requireId(data, "service")),
);
export const rejoinCommunityFn = createServerFn({ method: "POST" }).handler(({ data }) =>
	rejoinCommunity(getRequest().headers, requireId(data, "service")),
);
