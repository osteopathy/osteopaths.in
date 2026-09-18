export type CommunityMembershipStatus = "active" | "left" | "muted" | "removed";

export type CommunityMembership = {
	status: CommunityMembershipStatus;
	canPost: boolean;
};

export type CommunityMessage = {
	id: string;
	senderId: string;
	senderName: string | null;
	body: string;
	clientMessageId: string | null;
	createdAt: string;
};
