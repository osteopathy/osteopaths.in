import { createFileRoute, useLocation } from "@tanstack/react-router";
import { ProviderAppShell } from "#/components/provider-app/provider-app-shell";
import { RouteErrorBoundary, RoutePendingBoundary } from "#/components/route-boundaries";
import { publicProfileQueryOptions } from "#/features/osteopathy/directory.query-options";
import { OsteopathPublicProfilePage } from "#/features/osteopathy/public-profile-page";
import type { OsteopathProfileResponse } from "#/features/osteopathy/types";
import { visibleServiceBySlugQueryOptions } from "#/features/services/directory.query-options";
import { ServiceDirectoryPage } from "#/features/osteopathy/landing-page";

const SITE_ORIGIN = "https://wellbeing.qo1.workers.dev";
const FALLBACK_TITLE = "Osteopath public profile | Carepath";
const FALLBACK_DESCRIPTION = "Find an active osteopath public profile on Carepath.";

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
	const isOsteopathy = provider.serviceSlug === "osteopathy";
	const roleNoun = isOsteopathy ? "Osteopath" : `${provider.serviceName} provider`;
	const person: Record<string, unknown> = {
		"@type": "Person",
		name: displayName,
		url: canonicalUrl,
		jobTitle: roleNoun,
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
		headline: `${displayName} - ${roleNoun}`,
		description: provider.description || (isOsteopathy
			? `Explore ${displayName}'s osteopathic care, services, location, experience, and booking details.`
			: `Explore ${displayName}'s ${provider.serviceName} services, location, experience, and booking details.`),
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
 * etc), AND it's also the layout route for every deeper `/$service/*` path
 * (`/dashboard`, `/about`, `/articles`, ...) since a sibling `$service/`
 * directory of file routes exists alongside this file. A username can never
 * collide with a Service slug (enforced at registration and profile-edit
 * time — see `serviceSlugExists`), but TanStack Router's structural matching
 * can't know that: two dynamic siblings at the same depth would always
 * resolve to whichever one was registered first, regardless of which
 * segment the URL actually names. So this route is the only one registered
 * here, and it branches at runtime along two independent dimensions:
 *
 * 1. Service vs. username — using the Service slug set already loaded once
 *    by the root route's `beforeLoad`, a known Service slug takes the
 *    "service" branches below; anything else is a public username profile.
 * 2. Within the "service" branches, bare root vs. everything nested under
 *    it — a bare `/$service` URL (no further path segments) is that
 *    Service's own public, status-filtered directory; any deeper path
 *    (`/$service/dashboard`, `/$service/about`, ...) keeps rendering the
 *    authenticated `ProviderAppShell`, which renders its matched child via
 *    `<Outlet />` exactly as before.
 *
 * The two dimensions are independent: a username branch never nests
 * children (there's nothing under `/$username/...`), so only the "service"
 * kind needs the root-vs-nested distinction. That distinction is decided
 * from `location.pathname`'s segment count, mirroring the same segment-
 * counting convention `#/lib/provider-access.ts`'s route predicates already
 * use for the identical bare-root-vs-nested question.
 */
export const Route = createFileRoute("/$service")({
	loader: async ({ context, params }) => {
		if (context.serviceSlugSet.has(params.service)) {
			// Deliberately independent of the pathname. The router caches this
			// route's match by params, so `/kaal-gyan/about` -> `/kaal-gyan` reuses
			// the same match and does NOT re-run the loader. Deciding "directory or
			// app shell" here from `location.pathname` therefore left the stale
			// result in place and rendered the authenticated shell at the public
			// directory URL. That decision is made from the live location in the
			// component (and from the matched routes in `head`) instead.
			const service = await context.queryClient.ensureQueryData(
				visibleServiceBySlugQueryOptions(params.service),
			);
			return { kind: "service" as const, service };
		}
		const profile = await context.queryClient.ensureQueryData(publicProfileQueryOptions(params.service));
		return { kind: "username" as const, profile };
	},
	head: ({ loaderData, params, matches }) => {
		if (!loaderData) return {};
		if (loaderData.kind === "service") {
			// Only the bare `/$service` URL is the public directory; any deeper path
			// (`/$service/about`, `/$service/dashboard`, ...) has its own child match.
			const isDirectoryRoot = matches[matches.length - 1]?.routeId === "/$service";
			if (!isDirectoryRoot) return {};
			const service = loaderData.service;
			if (!service) return {};
			const canonicalUrl = `${SITE_ORIGIN}/${encodeURIComponent(params.service)}`;
			return {
				meta: [
					{ title: `${service.name} directory | Carepath` },
					{ name: "description", content: service.description },
					{ property: "og:title", content: `${service.name} directory | Carepath` },
					{ property: "og:description", content: service.description },
					{ property: "og:url", content: canonicalUrl },
				],
				links: [{ rel: "canonical", href: canonicalUrl }],
			};
		}
		const profile = loaderData.profile;
		const canonicalUrl = `${SITE_ORIGIN}/${encodeURIComponent(params.service)}`;
		const faqJsonLd = profile ? createFaqJsonLd(profile, canonicalUrl) : null;
		const displayName = profile?.provider.placeName || profile?.provider.username;
		const location = profile
			? [profile.provider.city, profile.provider.state].filter(Boolean).join(", ")
			: "";
		const roleNoun = profile?.provider.serviceSlug === "osteopathy" ? "Osteopath" : `${profile?.provider.serviceName} provider`;
		const title = displayName
			? `${truncate(displayName, 48)}${location ? ` | ${roleNoun} in ${truncate(location, 32)}` : ` | ${roleNoun}`} | Carepath`
			: FALLBACK_TITLE;
		const description = truncate(
			profile?.provider.description ||
				(displayName
					? profile?.provider.serviceSlug === "osteopathy"
						? `View ${displayName}'s osteopathic care, services, practice location${location ? ` in ${location}` : ""}, experience, and booking details.`
						: `View ${displayName}'s ${profile?.provider.serviceName} services, practice location${location ? ` in ${location}` : ""}, experience, and booking details.`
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
				{ property: "og:site_name", content: "Carepath" },
				{ property: "og:image", content: `${SITE_ORIGIN}/api/og/${encodeURIComponent(params.service)}` },
				{ property: "og:image:width", content: "1200" },
				{ property: "og:image:height", content: "630" },
				{ name: "twitter:card", content: "summary_large_image" },
				{ name: "twitter:title", content: title },
				{ name: "twitter:description", content: description },
				{ name: "twitter:image", content: `${SITE_ORIGIN}/api/og/${encodeURIComponent(params.service)}` },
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
	component: ServiceOrUsernameRoute,
	pendingComponent: () => <RoutePendingBoundary label="Loading provider app" />,
	errorComponent: (props) => (
		<RouteErrorBoundary {...props} label="The provider app could not be loaded" />
	),
});

function ServiceOrUsernameRoute() {
	const data = Route.useLoaderData();
	const { service } = Route.useParams();
	// Read from the live location so it stays correct when navigating between
	// `/$service` and `/$service/*` client-side (see the loader's comment).
	const isDirectoryRoot = useLocation({
		select: (location) => location.pathname.split("/").filter(Boolean).length === 1,
	});
	if (data?.kind === "service") {
		if (!isDirectoryRoot) return <ProviderAppShell />;
		if (!data.service) return <ServiceDirectoryUnavailable slug={service} />;
		return <ServiceDirectoryPage service={data.service} />;
	}
	return <OsteopathPublicProfilePage username={service} />;
}

/**
 * Rendered at a bare `/$service` root whose slug exists (so it isn't a
 * username-profile 404) but whose Service is `draft` or `deactivated` —
 * both have no reachable public directory, per the admin lifecycle.
 */
function ServiceDirectoryUnavailable({ slug }: { slug: string }) {
	return (
		<main className="flex min-h-svh items-center justify-center p-6">
			<section className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
				<h1 className="text-lg font-semibold">This directory isn't available</h1>
				<p className="mt-2 text-sm text-muted-foreground">
					{`"${slug}" doesn't have a public directory right now.`}
				</p>
			</section>
		</main>
	);
}
