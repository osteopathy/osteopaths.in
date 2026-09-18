import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createInboxSocket, dedupeInboxMessages, type InboxRoomMessage, type InboxRoomMessageRecord } from "#/features/inbox/partykit";
import { inboxClient } from "./client";
import type { InboxData, InboxMessage, SendMessageInput } from "./types";
import { instrumentConversationTransport, instrumentVisibleLoading } from "#/lib/performance-instrumentation";
import { inboxConversationQueryOptions, inboxSummaryQueryOptions, INBOX_SUMMARY_QUERY_KEY, inboxConversationQueryKey } from "../query-options";
export const INBOX_QUERY_KEYS = {
	summary: INBOX_SUMMARY_QUERY_KEY,
	conversation: inboxConversationQueryKey,
} as const;
type TransportStatus = "idle" | "connecting" | "connected" | "reconnecting" | "disconnected";
type PendingMessage = { resolve: (message: InboxMessage) => void; reject: (error: Error) => void };
const PARTYKIT_ENABLED = import.meta.env.VITE_ENABLE_PARTYKIT === "true";

function asRoomMessage(value: unknown): InboxRoomMessageRecord | null {
	if (!value || typeof value !== "object") return null;
	const record = value as Partial<InboxRoomMessageRecord>;
	if (typeof record.id !== "string" || typeof record.conversationId !== "string" || typeof record.senderId !== "string" || typeof record.body !== "string" || typeof record.createdAt !== "string") return null;
	return { id: record.id, conversationId: record.conversationId, senderId: record.senderId, body: record.body, clientMessageId: typeof record.clientMessageId === "string" ? record.clientMessageId : null, createdAt: record.createdAt };
}

function toInboxMessage(message: InboxRoomMessageRecord): InboxMessage {
	return { id: message.id, clientMessageId: message.clientMessageId, senderId: message.senderId, body: message.body, createdAt: message.createdAt };
}

function mergeRoomMessages(queryClient: ReturnType<typeof useQueryClient>, connectionId: string, messages: InboxMessage[]) {
	if (!messages.length) return;
	const summary = queryClient.getQueryData<InboxData>(INBOX_SUMMARY_QUERY_KEY);
	const conversation = summary?.conversations.find((item) => item.connectionId === connectionId);
	if (!conversation) return;
	queryClient.setQueryData<InboxMessage[]>(inboxConversationQueryKey(conversation.id), (current = []) => dedupeInboxMessages([...current, ...messages]));
	queryClient.setQueryData<InboxData>(INBOX_SUMMARY_QUERY_KEY, (current) => {
		if (!current) return current;
		const conversation = current.conversations.find((item) => item.connectionId === connectionId);
		if (!conversation) return current;
		const lastMessage = messages.at(-1);
		return {
			fellows: current.fellows.map((fellow) => fellow.id === conversation.participant.id && lastMessage
				? { ...fellow, lastMessagePreview: lastMessage.body, lastMessageAt: lastMessage.createdAt, unreadCount: 0 }
				: fellow),
			conversations: current.conversations.map((item) => item.connectionId === connectionId ? { ...item } : item),
		};
	});
}

export function useInbox(
	service: string,
	enabled: boolean,
	selectedConnectionId?: string,
	selectedConversationId?: string,
	pollConversation = false,
) {
	const queryClient = useQueryClient();
	const socketRef = useRef<ReturnType<typeof createInboxSocket> | null>(null);
	const pendingRef = useRef(new Map<string, PendingMessage>());
	const [transportStatus, setTransportStatus] = useState<TransportStatus>("idle");
	const [transportError, setTransportError] = useState<string | null>(null);
	const query = useQuery({ ...inboxSummaryQueryOptions(service), enabled });
	const selectedConversation = query.data?.conversations.find((item) => item.id === selectedConversationId);
	const historyQuery = useQuery({
		...(selectedConversationId ? inboxConversationQueryOptions(service, selectedConversationId) : inboxConversationQueryOptions(service, "none")),
		enabled: enabled && Boolean(selectedConversationId),
	});
	useEffect(() => {
		instrumentVisibleLoading("provider-app-inbox", query.isLoading || historyQuery.isLoading, {
			selectedConversation: Boolean(selectedConversationId),
		});
	}, [historyQuery.isLoading, query.isLoading, selectedConversationId]);
	const activeConnectionId = selectedConnectionId ?? selectedConversation?.connectionId;

	useEffect(() => {
		if (!enabled || !pollConversation || !selectedConversationId) return;
		const intervalId = window.setInterval(() => {
			void queryClient.invalidateQueries({
				queryKey: inboxConversationQueryKey(selectedConversationId),
				refetchType: "active",
			});
		}, 1000);
		return () => window.clearInterval(intervalId);
	}, [enabled, pollConversation, queryClient, selectedConversationId]);

	useEffect(() => {
		if (!enabled || !selectedConversationId || !selectedConversation) return;
		void inboxClient.markConversationRead(service, selectedConversationId).then(() => {
			queryClient.setQueryData<InboxData>(INBOX_SUMMARY_QUERY_KEY, (current) => current ? {
				...current,
				fellows: current.fellows.map((fellow) => fellow.id === selectedConversation.participant.id ? { ...fellow, unreadCount: 0 } : fellow),
			} : current);
		}).catch(() => undefined);
	}, [enabled, queryClient, selectedConversationId, selectedConversation?.participant.id]);

	useEffect(() => {
		if (!PARTYKIT_ENABLED || !enabled || !activeConnectionId) {
			socketRef.current?.close();
			socketRef.current = null;
			setTransportStatus("idle");
			setTransportError(null);
			return;
		}
		let socket: ReturnType<typeof createInboxSocket>;
		try {
			socket = createInboxSocket(activeConnectionId);
		} catch (error) {
			instrumentConversationTransport("create-error");
			setTransportStatus("disconnected");
			setTransportError(error instanceof Error ? error.message : "Unable to connect to inbox.");
			return;
		}
		socketRef.current = socket;
		instrumentConversationTransport("connecting");
		setTransportStatus("connecting");
		setTransportError(null);
		const markRead = () => {
			const conversation = queryClient.getQueryData<InboxData>(INBOX_SUMMARY_QUERY_KEY)?.conversations.find((item) => item.connectionId === activeConnectionId);
			if (!conversation) return;
			void inboxClient.markConversationRead(service, conversation.id).then(() => {
				queryClient.setQueryData<InboxData>(INBOX_SUMMARY_QUERY_KEY, (current) => current ? { ...current, fellows: current.fellows.map((fellow) => fellow.id === conversation.participant.id ? { ...fellow, unreadCount: 0 } : fellow) } : current);
			}).catch(() => undefined);
		};
		socket.onopen = () => { instrumentConversationTransport("connected"); setTransportStatus("connected"); setTransportError(null); markRead(); };
		socket.onmessage = (event) => {
			let payload: InboxRoomMessage;
			try {
				payload = JSON.parse(typeof event.data === "string" ? event.data : "") as InboxRoomMessage;
			} catch {
				setTransportError("Received an invalid inbox update.");
				return;
			}
			if (payload.type === "error") {
				instrumentConversationTransport("error");
				setTransportError(payload.error || "Unable to send message.");
				const error = new Error(payload.error || "Unable to send message.");
				for (const pending of pendingRef.current.values()) pending.reject(error);
				pendingRef.current.clear();
				return;
			}
			const records = payload.type === "history"
				? (payload.messages ?? []).map(asRoomMessage).filter((message): message is InboxRoomMessageRecord => Boolean(message))
				: [asRoomMessage(payload.message)].filter((message): message is InboxRoomMessageRecord => Boolean(message));
			const messages = records.map(toInboxMessage);
			instrumentConversationTransport(payload.type === "history" ? "history" : payload.type === "ack" ? "ack" : "message", { count: messages.length });
			mergeRoomMessages(queryClient, activeConnectionId, messages);
			if (messages.length) markRead();
			if (payload.type === "ack" && records[0]) {
				const key = records[0].clientMessageId;
				const pending = key ? pendingRef.current.get(key) : undefined;
				if (pending && key) {
					pendingRef.current.delete(key);
					pending.resolve(toInboxMessage(records[0]));
				}
			}
		};
		socket.onerror = () => { instrumentConversationTransport("error"); setTransportError("Inbox connection failed. Retrying..."); setTransportStatus("reconnecting"); };
		socket.onclose = (event) => {
			if (socketRef.current !== socket) return;
			instrumentConversationTransport("closed", { authorized: event.code !== 1008 });
			setTransportStatus(event.code === 1008 ? "disconnected" : "reconnecting");
			if (event.code === 1008) {
				const error = new Error("Your inbox session is no longer authorized.");
				setTransportError(error.message);
				for (const pending of pendingRef.current.values()) pending.reject(error);
				pendingRef.current.clear();
			}
		};
		return () => {
			socket.close();
			if (socketRef.current === socket) socketRef.current = null;
		};
	}, [activeConnectionId, enabled, queryClient]);

	const sendMessage = useMutation({
		mutationFn: async (input: SendMessageInput) => {
			const socket = socketRef.current;
			const conversation = queryClient.getQueryData<InboxData>(INBOX_SUMMARY_QUERY_KEY)?.conversations.find((item) => item.id === input.conversationId);
			if (!conversation) throw new Error("Select a Conversation before sending a message.");
			if (PARTYKIT_ENABLED && conversation.connectionId !== activeConnectionId) {
				throw new Error("Select this Conversation before sending a message.");
			}
			const clientMessageId = crypto.randomUUID();
			if (!PARTYKIT_ENABLED) {
				return inboxClient.sendMessage(service, { ...input, clientMessageId });
			}
			if (!socket || socket.readyState !== WebSocket.OPEN) throw new Error("Inbox is reconnecting. Please try again.");
			return new Promise<InboxMessage>((resolve, reject) => {
				pendingRef.current.set(clientMessageId, { resolve, reject });
				socket.send(JSON.stringify({ type: "message", body: input.body, clientMessageId }));
			});
		},
		onError: (error) => setTransportError(error instanceof Error ? error.message : "Unable to send message."),
		onSuccess: (message, input) => {
			queryClient.setQueryData<InboxMessage[]>(inboxConversationQueryKey(input.conversationId), (current = []) => dedupeInboxMessages([...current, message]));
			queryClient.setQueryData<InboxData>(INBOX_SUMMARY_QUERY_KEY, (current) => {
				if (!current) return current;
				const conversation = current.conversations.find((item) => item.id === input.conversationId);
				if (!conversation) return current;
				return {
					...current,
					fellows: current.fellows.map((fellow) => fellow.id === conversation.participant.id
						? { ...fellow, lastMessagePreview: message.body, lastMessageAt: message.createdAt, unreadCount: 0 }
						: fellow),
				};
			});
		},
	});
	const openConversation = useMutation({
		mutationFn: (providerId: string) => inboxClient.openConversation(service, providerId),
		onSuccess: (conversation) => {
			queryClient.setQueryData<InboxData>(INBOX_SUMMARY_QUERY_KEY, (current) => {
				if (!current) return current;
				const conversations = current.conversations.some((item) => item.id === conversation.id) ? current.conversations.map((item) => item.id === conversation.id ? conversation : item) : [...current.conversations, conversation];
				return { fellows: current.fellows.map((fellow) => fellow.id === conversation.participant.id ? { ...fellow, ...conversation.participant, unreadCount: 0 } : fellow), conversations };
			});
		},
	});
	return { ...query, history: historyQuery, sendMessage, openConversation, transportStatus, transportError };
}
