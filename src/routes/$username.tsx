import { createFileRoute } from "@tanstack/react-router";
import { PublicArticleDetailPage } from "#/features/osteopathy/public-article-pages";
import { articleDetailSeo } from "#/features/osteopathy/public-article-seo";
import { publicArticleByIdQueryOptions } from "#/features/osteopathy/public-articles";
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

export const Route = createFileRoute("/$username")({
	loader: async ({ context, params }) => {
		const [profile, article] = await Promise.all([
			context.queryClient.ensureQueryData(publicProfileQueryOptions(params.username)),
			context.queryClient.ensureQueryData(publicArticleByIdQueryOptions(params.username)),
		]);
		return { profile, article };
	},
	head: ({ loaderData, params, location: routerLocation }) => {
		if (routerLocation.pathname !== `/${params.username}` && routerLocation.pathname !== `/${params.username}/`) {
			return {};
		}
		if (loaderData.article) {
			const seo = articleDetailSeo(loaderData.article);
			return {
				meta: [
					{ title: seo.title },
					{ name: "description", content: seo.description },
					{ name: "robots", content: seo.robots },
					{ property: "og:title", content: seo.title },
					{ property: "og:description", content: seo.description },
					{ property: "og:url", content: seo.canonicalUrl },
					{ property: "og:type", content: "article" },
					{ property: "og:site_name", content: "osteopaths.in" },
					{ property: "og:image", content: seo.image },
					{ name: "twitter:card", content: "summary_large_image" },
					{ name: "twitter:title", content: seo.title },
					{ name: "twitter:description", content: seo.description },
					{ name: "twitter:image", content: seo.image },
				],
				links: [{ rel: "canonical", href: seo.canonicalUrl }],
				scripts: [{ type: "application/ld+json", children: seo.jsonLd }],
			};
		}
		const profile = loaderData.profile;
		const canonicalUrl = `${SITE_ORIGIN}/${encodeURIComponent(params.username)}`;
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
			links: [{ rel: "canonical", href: canonicalUrl }],
			scripts: profile
				? [{ type: "application/ld+json", children: createProfileJsonLd(profile, canonicalUrl) }]
				: [],
		};
	},
	component: UsernameRoutePage,
});

function UsernameRoutePage() {
	const { article } = Route.useLoaderData();
	if (article) return <PublicArticleDetailPage articleId={article.id} />;
	return <OsteopathPublicProfilePage />;
}
