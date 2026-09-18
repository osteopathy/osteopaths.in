import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	createCommunitySocket,
	dedupeCommunityMessages,
	type CommunityRoomMessage,
	type CommunityRoomMessageRecord,
} from "#/features/service-community/partykit";
import { communityClient } from "./client";
import type { CommunityMembership, CommunityMessage } from "./types";
import { communityMembershipQueryOptions, communityMessagesQueryOptions, providerAppQueryKeys } from "../query-options";

type TransportStatus = "idle" | "connecting" | "connected" | "reconnecting" | "disconnected";
type PendingMessage = { resolve: (message: CommunityMessage) => void; reject: (error: Error) => void };
const PARTYKIT_ENABLED = import.meta.env.VITE_ENABLE_PARTYKIT === "true";

function asRoomMessage(value: unknown): CommunityRoomMessageRecord | null {
	if (!value || typeof value !== "object") return null;
	const record = value as Partial<CommunityRoomMessageRecord>;
	if (typeof record.id !== "string" || typeof record.senderId !== "string" || typeof record.body !== "string" || typeof record.createdAt !== "string") return null;
	return {
		id: record.id,
		serviceId: typeof record.serviceId === "string" ? record.serviceId : "",
		senderId: record.senderId,
		senderName: typeof record.senderName === "string" ? record.senderName : null,
		body: record.body,
		clientMessageId: typeof record.clientMessageId === "string" ? record.clientMessageId : null,
		createdAt: record.createdAt,
	};
}

function toCommunityMessage(message: CommunityRoomMessageRecord): CommunityMessage {
	return { id: message.id, senderId: message.senderId, senderName: message.senderName, body: message.body, clientMessageId: message.clientMessageId, createdAt: message.createdAt };
}

export function useCommunity(service: string, enabled: boolean) {
	const queryClient = useQueryClient();
	const socketRef = useRef<ReturnType<typeof createCommunitySocket> | null>(null);
	const pendingRef = useRef(new Map<string, PendingMessage>());
	const [transportStatus, setTransportStatus] = useState<TransportStatus>("idle");
	const [transportError, setTransportError] = useState<string | null>(null);

	const membershipQuery = useQuery({ ...communityMembershipQueryOptions(service), enabled });
	const messagesQuery = useQuery({ ...communityMessagesQueryOptions(service), enabled: enabled && membershipQuery.data?.status !== "left" && membershipQuery.data?.status !== "removed" });

	const canConnect = enabled && PARTYKIT_ENABLED && (membershipQuery.data?.status === "active" || membershipQuery.data?.status === "muted");

	useEffect(() => {
		if (!canConnect) {
			socketRef.current?.close();
			socketRef.current = null;
			setTransportStatus("idle");
			setTransportError(null);
			return;
		}
		let socket: ReturnType<typeof createCommunitySocket>;
		try {
			socket = createCommunitySocket(service);
		} catch (error) {
			setTransportStatus("disconnected");
			setTransportError(error instanceof Error ? error.message : "Unable to connect to the community room.");
			return;
		}
		socketRef.current = socket;
		setTransportStatus("connecting");
		setTransportError(null);
		socket.onopen = () => { setTransportStatus("connected"); setTransportError(null); };
		socket.onmessage = (event) => {
			let payload: CommunityRoomMessage;
			try {
				payload = JSON.parse(typeof event.data === "string" ? event.data : "") as CommunityRoomMessage;
			} catch {
				setTransportError("Received an invalid community update.");
				return;
			}
			if (payload.type === "error") {
				setTransportError(payload.error || "Unable to send message.");
				const error = new Error(payload.error || "Unable to send message.");
				for (const pending of pendingRef.current.values()) pending.reject(error);
				pendingRef.current.clear();
				return;
			}
			if (payload.type === "removed") {
				if (payload.messageId) {
					queryClient.setQueryData<CommunityMessage[]>(providerAppQueryKeys.communityMessages(service), (current = []) =>
						current.filter((message) => message.id !== payload.messageId));
				}
				return;
			}
			const records = payload.type === "history"
				? (payload.messages ?? []).map(asRoomMessage).filter((message): message is CommunityRoomMessageRecord => Boolean(message))
				: [asRoomMessage(payload.message)].filter((message): message is CommunityRoomMessageRecord => Boolean(message));
			const messages = records.map(toCommunityMessage);
			if (messages.length) {
				queryClient.setQueryData<CommunityMessage[]>(providerAppQueryKeys.communityMessages(service), (current = []) => dedupeCommunityMessages([...current, ...messages]));
			}
			if (payload.type === "ack" && records[0]) {
				const key = records[0].clientMessageId;
				const pending = key ? pendingRef.current.get(key) : undefined;
				if (pending && key) {
					pendingRef.current.delete(key);
					pending.resolve(toCommunityMessage(records[0]));
				}
			}
		};
		socket.onerror = () => { setTransportError("Community room connection failed. Retrying..."); setTransportStatus("reconnecting"); };
		socket.onclose = (event) => {
			if (socketRef.current !== socket) return;
			setTransportStatus(event.code === 1008 ? "disconnected" : "reconnecting");
			if (event.code === 1008) {
				const error = new Error("Your community room session is no longer authorized.");
				setTransportError(error.message);
				for (const pending of pendingRef.current.values()) pending.reject(error);
				pendingRef.current.clear();
			}
		};
		return () => {
			socket.close();
			if (socketRef.current === socket) socketRef.current = null;
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [canConnect, service, queryClient]);

	const sendMessage = useMutation({
		mutationFn: async (body: string) => {
			const clientMessageId = crypto.randomUUID();
			if (!PARTYKIT_ENABLED) {
				return communityClient.sendMessage(service, { body, clientMessageId });
			}
			const socket = socketRef.current;
			if (!socket || socket.readyState !== WebSocket.OPEN) throw new Error("Community room is reconnecting. Please try again.");
			return new Promise<CommunityMessage>((resolve, reject) => {
				pendingRef.current.set(clientMessageId, { resolve, reject });
				socket.send(JSON.stringify({ type: "message", body, clientMessageId }));
			});
		},
		onError: (error) => setTransportError(error instanceof Error ? error.message : "Unable to send message."),
		onSuccess: (message) => {
			queryClient.setQueryData<CommunityMessage[]>(providerAppQueryKeys.communityMessages(service), (current = []) => dedupeCommunityMessages([...current, message]));
		},
	});

	const leave = useMutation({
		mutationFn: () => communityClient.leave(service),
		onSuccess: (membership) => queryClient.setQueryData<CommunityMembership>(providerAppQueryKeys.communityMembership(service), membership),
	});

	const rejoin = useMutation({
		mutationFn: () => communityClient.rejoin(service),
		onSuccess: (membership) => {
			queryClient.setQueryData<CommunityMembership>(providerAppQueryKeys.communityMembership(service), membership);
			void queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.communityMessages(service) });
		},
	});

	return { membershipQuery, messagesQuery, sendMessage, leave, rejoin, transportStatus, transportError };
}
