import { PUBLIC_SOCIAL_PLATFORMS } from "#/features/osteopathy/public-social-links";

export type TestimonialInput = {
	id?: string;
	kind: "text" | "video";
	patientName: string;
	patientPhoto?: string;
	message?: string;
	videoUrl?: string;
};

export type SocialLinkInput = { id?: string; platform: string; url: string };

export function isHttpUrl(value: string) {
	try {
		const url = new URL(value.trim());
		return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname);
	} catch {
		return false;
	}
}

/** Returns the first problem with a testimonial, or null when it can be saved. */
export function validateTestimonial(input: TestimonialInput): string | null {
	if (input.kind !== "text" && input.kind !== "video") return "Choose a written or video testimonial.";
	if (input.patientName.trim().length < 2) return "Add the client's name.";
	if (input.kind === "text" && !input.message?.trim()) return "Add what the client said.";
	if (input.kind === "video" && !input.videoUrl?.trim()) return "Upload the testimonial video.";
	if (input.patientPhoto?.trim() && !isHttpUrl(input.patientPhoto)) return "The client's photo link is not valid.";
	if (input.kind === "video" && !isHttpUrl(input.videoUrl ?? "")) return "The video link is not valid.";
	return null;
}

/** Returns the first problem with a social link, or null. Only the platforms the public profile shows can be added. */
export function validateSocialLink(input: SocialLinkInput): string | null {
	if (!(PUBLIC_SOCIAL_PLATFORMS as readonly string[]).includes(input.platform)) {
		return "Choose Instagram, Facebook or LinkedIn.";
	}
	if (!isHttpUrl(input.url)) return "Enter a full link starting with https://.";
	return null;
}

/** Moves `id` one place up or down, returning the full new order of ids. */
export function reorderIds(ids: string[], id: string, direction: "up" | "down"): string[] {
	const index = ids.indexOf(id);
	const target = direction === "up" ? index - 1 : index + 1;
	if (index === -1 || target < 0 || target >= ids.length) return ids;
	const next = [...ids];
	[next[index], next[target]] = [next[target], next[index]];
	return next;
}

/** An upload field may hold a plain URL, one upload object, or a list of them; this returns the first URL, or "". */
export function firstUploadUrl(value: unknown): string {
	const first = Array.isArray(value) ? value[0] : value;
	if (typeof first === "string") return first.trim();
	if (first && typeof first === "object") {
		const record = first as { url?: unknown; ufsUrl?: unknown };
		if (typeof record.url === "string") return record.url.trim();
		if (typeof record.ufsUrl === "string") return record.ufsUrl.trim();
	}
	return "";
}
