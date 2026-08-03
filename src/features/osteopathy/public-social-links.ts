export const PUBLIC_SOCIAL_PLATFORMS = ["instagram", "facebook", "linkedin"] as const;

export type PublicSocialPlatform = (typeof PUBLIC_SOCIAL_PLATFORMS)[number];

export type PublicSocialLink = {
	platform: PublicSocialPlatform;
	url: string;
};

type SocialLinkRecord = {
	platform: string;
	url: string;
};

export function selectPublicSocialLinks(records: SocialLinkRecord[]): PublicSocialLink[] {
	return records.flatMap((record) => {
		if (!PUBLIC_SOCIAL_PLATFORMS.includes(record.platform as PublicSocialPlatform) || !isSafeUrl(record.url)) {
			return [];
		}

		return [{ platform: record.platform as PublicSocialPlatform, url: record.url.trim() }];
	});
}

function isSafeUrl(value: string): boolean {
	try {
		const url = new URL(value.trim());
		return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname);
	} catch {
		return false;
	}
}
