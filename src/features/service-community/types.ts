import type { ServiceCommunityMembershipStatus } from "#/db/schema";

export type CommunityMessage = {
	id: string;
	serviceId: string;
	senderId: string;
	senderName: string | null;
	body: string;
	clientMessageId: string | null;
	createdAt: Date;
};

export type CommunityMembershipView = {
	status: ServiceCommunityMembershipStatus;
	canPost: boolean;
};
