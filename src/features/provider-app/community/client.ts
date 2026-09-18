import {
	getCommunityMembershipFn,
	leaveCommunityFn,
	listCommunityMessagesFn,
	rejoinCommunityFn,
	sendCommunityMessageFn,
} from "#/features/service-community/functions";
import type { CommunityMembershipView, CommunityMessage as ServerCommunityMessage } from "#/features/service-community/types";
import type { CommunityMembership, CommunityMessage } from "./types";

type CommunityFunctions = {
	getMembership: (input: { data: { service: string } }) => Promise<CommunityMembershipView>;
	listMessages: (input: { data: { service: string } }) => Promise<{ messages: ServerCommunityMessage[] }>;
	sendMessage: (input: { data: { service: string; body: string; clientMessageId?: string } }) => Promise<ServerCommunityMessage>;
	leave: (input: { data: { service: string } }) => Promise<CommunityMembershipView>;
	rejoin: (input: { data: { service: string } }) => Promise<CommunityMembershipView>;
};

const serverFunctions = {
	getMembership: getCommunityMembershipFn,
	listMessages: listCommunityMessagesFn,
	sendMessage: sendCommunityMessageFn,
	leave: leaveCommunityFn,
	rejoin: rejoinCommunityFn,
} as unknown as CommunityFunctions;

function toMessage(message: ServerCommunityMessage): CommunityMessage {
	return {
		id: message.id,
		senderId: message.senderId,
		senderName: message.senderName,
		body: message.body,
		clientMessageId: message.clientMessageId,
		createdAt: message.createdAt instanceof Date ? message.createdAt.toISOString() : message.createdAt,
	};
}

export const communityClient = {
	async getMembership(service: string): Promise<CommunityMembership> {
		return serverFunctions.getMembership({ data: { service } });
	},
	async listMessages(service: string): Promise<CommunityMessage[]> {
		const { messages } = await serverFunctions.listMessages({ data: { service } });
		return messages.map(toMessage);
	},
	async sendMessage(service: string, input: { body: string; clientMessageId?: string }): Promise<CommunityMessage> {
		return toMessage(await serverFunctions.sendMessage({ data: { service, ...input } }));
	},
	async leave(service: string): Promise<CommunityMembership> {
		return serverFunctions.leave({ data: { service } });
	},
	async rejoin(service: string): Promise<CommunityMembership> {
		return serverFunctions.rejoin({ data: { service } });
	},
};
