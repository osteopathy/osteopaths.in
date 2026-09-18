import { createFileRoute } from "@tanstack/react-router";
import { ProviderAppShell } from "#/components/provider-app/provider-app-shell";
import { RouteErrorBoundary, RoutePendingBoundary } from "#/components/route-boundaries";
import { publicProfileQueryOptions } from "#/features/osteopathy/directory.query-options";
import { OsteopathPublicProfilePage } from "#/features/osteopathy/public-profile-page";
import type { OsteopathProfileResponse } from "#/features/osteopathy/types";

const SITE_ORIGIN = "https://osteopaths.in";
const FALLBACK_TITLE = "Osteopath public profile | osteopaths.in";
const FALLBACK_DESCRIPTION = "Find an active osteopath public profile on osteopaths.in.";

function truncate(value: string, maxLength: number) {
	return value.length > maxLength ? `${value.slice(0, maxLength - 1).trimEnd()}…` : value;
}

function createProfileJsonLd(profile: OsteopathProfileResponse, canonicalUrl: string) {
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

/**
 * `/$service` is the single top-level dynamic route for every first path
 * segment other than the small set of static siblings (`/about`, `/sign-in`,
 * etc). A username can never collide with a Service slug (enforced at
 * registration and profile-edit time — see `serviceSlugExists`), but
 * TanStack Router's structural matching can't know that: two dynamic
 * siblings at the same depth would always resolve to whichever one was
 * registered first, regardless of which segment the URL actually names. So
 * this route is the only one registered here, and it branches at runtime
 * — using the Service slug set already loaded once by the root route's
 * `beforeLoad` — into either the provider-app shell (a real Service) or the
 * public username-profile page (anything else).
 */
export const Route = createFileRoute("/$service")({
	loader: async ({ context, params }) => {
		if (context.serviceSlugSet.has(params.service)) {
			return { kind: "service" as const };
		}
		const profile = await context.queryClient.ensureQueryData(publicProfileQueryOptions(params.service));
		return { kind: "username" as const, profile };
	},
	head: ({ loaderData, params }) => {
		if (!loaderData || loaderData.kind === "service") return {};
		const profile = loaderData.profile;
		const canonicalUrl = `${SITE_ORIGIN}/${encodeURIComponent(params.service)}`;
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
				{ property: "og:image", content: `${SITE_ORIGIN}/api/og/${encodeURIComponent(params.service)}` },
				{ property: "og:image:width", content: "1200" },
				{ property: "og:image:height", content: "630" },
				{ name: "twitter:card", content: "summary_large_image" },
				{ name: "twitter:title", content: title },
				{ name: "twitter:description", content: description },
				{ name: "twitter:image", content: `${SITE_ORIGIN}/api/og/${encodeURIComponent(params.service)}` },
			],
			links: [{ rel: "canonical", href: canonicalUrl }],
			scripts: profile
				? [
						{ type: "application/ld+json", children: createProfileJsonLd(profile, canonicalUrl) },
						...(faqJsonLd ? [{ type: "application/ld+json", children: faqJsonLd }] : []),
					]
				: [],
		};
	},
	component: ServiceOrUsernameRoute,
	pendingComponent: () => <RoutePendingBoundary label="Loading provider app" />,
	errorComponent: (props) => (
		<RouteErrorBoundary {...props} label="The provider app could not be loaded" />
	),
});

function ServiceOrUsernameRoute() {
	const data = Route.useLoaderData();
	const { service } = Route.useParams();
	if (data?.kind === "service") {
		return <ProviderAppShell />;
	}
	return <OsteopathPublicProfilePage username={service} />;
}
