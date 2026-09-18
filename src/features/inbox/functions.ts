import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import {
	authorizeInboxConnection,
	ensureConversation,
	getProviderProfileContext,
	listConversations,
	listFellowServiceProviders,
	listMessages,
	markConversationRead,
	sendMessage,
} from "./server";

const requireId = (data: unknown, key: string) => {
	const value = data && typeof data === "object" ? (data as Record<string, unknown>)[key] : undefined;
	if (typeof value !== "string" || !value.trim()) throw new Error(`${key} is required.`);
	return value.trim();
};

export const listFellowServiceProvidersFn = createServerFn({ method: "GET" }).handler(({ data }) => listFellowServiceProviders(getRequest().headers, requireId(data, "service")));
export const getProviderProfileContextFn = createServerFn({ method: "GET" }).handler(({ data }) => getProviderProfileContext(getRequest().headers, requireId(data, "service"), requireId(data, "providerId")));
export const ensureConversationFn = createServerFn({ method: "POST" }).handler(({ data }) => ensureConversation(getRequest().headers, requireId(data, "service"), requireId(data, "providerId")));
export const listConversationsFn = createServerFn({ method: "GET" }).handler(({ data }) => listConversations(getRequest().headers, requireId(data, "service")));
export const listMessagesFn = createServerFn({ method: "GET" }).handler(({ data }) => listMessages(getRequest().headers, requireId(data, "service"), requireId(data, "conversationId")));
export const sendMessageFn = createServerFn({ method: "POST" }).handler(({ data }) => {
	const service = requireId(data, "service");
	const conversationId = requireId(data, "conversationId");
	const body = data && typeof data === "object" ? (data as Record<string, unknown>).body : undefined;
	if (typeof body !== "string") throw new Error("body is required.");
	const clientMessageId = data && typeof data === "object" && typeof (data as Record<string, unknown>).clientMessageId === "string"
		? ((data as Record<string, unknown>).clientMessageId as string).trim() || undefined
		: undefined;
	return sendMessage(getRequest().headers, service, { conversationId, body, clientMessageId });
});
export const markConversationReadFn = createServerFn({ method: "POST" }).handler(({ data }) => markConversationRead(getRequest().headers, requireId(data, "service"), requireId(data, "conversationId")));
export const authorizeInboxConnectionFn = createServerFn({ method: "POST" }).handler(({ data }) => authorizeInboxConnection(getRequest().headers, requireId(data, "service"), requireId(data, "conversationId")));
