import { createFileRoute } from "@tanstack/react-router";
import { publicProfileQueryOptions } from "#/features/osteopathy/directory.query-options";
import { OsteopathPublicProfilePage } from "#/features/osteopathy/public-profile-page";
import type { OsteopathProfileResponse } from "#/features/osteopathy/types";

const SITE_ORIGIN = "https://osteopaths.in";
const FALLBACK_TITLE = "Osteopath public profile | osteopaths.in";
const FALLBACK_DESCRIPTION = "Find an active osteopath public profile on osteopaths.in.";

function truncate(value: string, maxLength: number) {
	return value.length > maxLength ? `${value.slice(0, maxLength - 1).trimEnd()}…` : value;
}

function createProfileJsonLd(
	profile: OsteopathProfileResponse,
	canonicalUrl: string,
) {
	const { provider, socialLinks } = profile;
	const displayName = provider.placeName || provider.username;
	const location = [provider.city, provider.state, provider.country].filter(Boolean).join(", ");
	const address = Object.fromEntries(
		[
			["streetAddress", provider.street],
			["addressLocality", provider.city],
			["addressRegion", provider.state],
			["addressCountry", provider.country],
		].filter(([, value]) => value),
	);
	const person: Record<string, unknown> = {
		"@type": "Person",
		name: displayName,
		url: canonicalUrl,
		jobTitle: "Osteopath",
	};

	if (provider.profilePhotoUrl) person.image = provider.profilePhotoUrl;
	if (Object.keys(address).length) person.address = { "@type": "PostalAddress", ...address };
	else if (location) person.address = { "@type": "PostalAddress", addressLocality: location };
	if (socialLinks.length) person.sameAs = socialLinks.map(({ url }) => url);
	if (provider.supportPhone) person.telephone = provider.supportPhone;
	if (provider.supportEmail) person.email = provider.supportEmail;

	return JSON.stringify({
		"@context": "https://schema.org",
		"@type": "ProfilePage",
		url: canonicalUrl,
		mainEntity: person,
		headline: `${displayName} - Osteopath`,
		description: provider.description || `Explore ${displayName}'s osteopathic care, services, location, experience, and booking details.`,
	}).replace(/</g, "\\u003c");
}

function createFaqJsonLd(profile: OsteopathProfileResponse, canonicalUrl: string) {
	const faqs = profile.pageContent?.faqs
		.map((faq) => ({ question: faq.question.trim(), answer: faq.answer.trim() }))
		.filter((faq) => faq.question && faq.answer);
	if (!faqs?.length) return null;
	return JSON.stringify({
		"@context": "https://schema.org",
		"@type": "FAQPage",
		url: canonicalUrl,
		mainEntity: faqs.map((faq) => ({
			"@type": "Question",
			name: faq.question,
			acceptedAnswer: { "@type": "Answer", text: faq.answer },
		})),
	}).replace(/</g, "\\u003c");
}

export const Route = createFileRoute("/$username")({
	loader: ({ context, params }) => context.queryClient.ensureQueryData(publicProfileQueryOptions(params.username)),
	head: ({ loaderData, params }) => {
		const profile = loaderData;
		const canonicalUrl = `${SITE_ORIGIN}/${encodeURIComponent(params.username)}`;
		const faqJsonLd = profile ? createFaqJsonLd(profile, canonicalUrl) : null;
		const displayName = profile?.provider.placeName || profile?.provider.username;
		const location = profile
			? [profile.provider.city, profile.provider.state].filter(Boolean).join(", ")
			: "";
		const title = displayName
			? `${truncate(displayName, 48)}${location ? ` | Osteopath in ${truncate(location, 32)}` : " | Osteopath"} | osteopaths.in`
			: FALLBACK_TITLE;
		const description = truncate(
			profile?.provider.description ||
				(displayName
					? `View ${displayName}'s osteopathic care, services, practice location${location ? ` in ${location}` : ""}, experience, and booking details.`
					: FALLBACK_DESCRIPTION),
			160,
		);

		return {
			meta: [
				{ title },
				{ name: "description", content: description },
				{
					name: "robots",
					content: profile?.provider.visibilityType === "public" ? "index,follow" : "noindex,nofollow",
				},
				{ property: "og:title", content: title },
				{ property: "og:description", content: description },
				{ property: "og:url", content: canonicalUrl },
				{ property: "og:type", content: "profile" },
				{ property: "og:site_name", content: "osteopaths.in" },
				{ property: "og:image", content: `${SITE_ORIGIN}/api/og/${encodeURIComponent(params.username)}` },
				{ property: "og:image:width", content: "1200" },
				{ property: "og:image:height", content: "630" },
				{ name: "twitter:card", content: "summary_large_image" },
				{ name: "twitter:title", content: title },
				{ name: "twitter:description", content: description },
				{ name: "twitter:image", content: `${SITE_ORIGIN}/api/og/${encodeURIComponent(params.username)}` },
			],
			links: [
				{ rel: "canonical", href: canonicalUrl },
				// Only when this provider requires OTP verification for booking - most
				// profiles don't, and preconnecting elsewhere would be wasted work.
				...(profile?.provider.bookingVerificationMode === "otp_required"
					? [{ rel: "preconnect", href: "https://verify.msg91.com" }]
					: []),
			],
			scripts: profile
				? [
						{ type: "application/ld+json", children: createProfileJsonLd(profile, canonicalUrl) },
						...(faqJsonLd ? [{ type: "application/ld+json", children: faqJsonLd }] : []),
					]
				: [],
		};
	},
	component: UsernameRoutePage,
});

function UsernameRoutePage() {
	return <OsteopathPublicProfilePage />;
}
