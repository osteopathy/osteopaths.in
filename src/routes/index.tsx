import { ServiceHubPage } from '#/features/services/hub-page'
import { allProvidersSearchQueryOptions, visibleServicesQueryOptions } from '#/features/services/directory.query-options'
import { createFileRoute } from '@tanstack/react-router'

// Matches the SITE_ORIGIN convention used for og:image/canonical URLs
// elsewhere (`__root.tsx`, `$service.tsx`, `sitemap[.]xml.ts`): a build-time
// constant, not the request's real host, so it needs updating alongside
// those when this deploys under its real domain.
const SITE_ORIGIN = 'https://wellbeing.q1b.dev'
const HOME_TITLE = 'Find a Service Provider Near You | Carepath'
const HOME_DESCRIPTION = 'Browse every service on the platform and step into the directory that fits what you need.'

const ALL_PROVIDERS_PRELOAD_PAGE_SIZE = 24

export const Route = createFileRoute('/')({
	loader: ({ context }) =>
		Promise.all([
			context.queryClient.ensureQueryData(visibleServicesQueryOptions()),
			// Preloads the always-visible "Browse all providers" grid the same
			// way the Service cards above it are preloaded, so it's part of the
			// initial SSR payload instead of a client-only fetch that flashes a
			// loading state on first paint. The search-box results (which only
			// fire once a query is typed) stay client-only, since they can't be
			// known ahead of a user's input.
			context.queryClient.ensureQueryData(allProvidersSearchQueryOptions({ pageSize: ALL_PROVIDERS_PRELOAD_PAGE_SIZE })),
		]),
	head: () => ({
		meta: [
			{ title: HOME_TITLE },
			{ name: 'description', content: HOME_DESCRIPTION },
			{ property: 'og:type', content: 'website' },
			{ property: 'og:title', content: HOME_TITLE },
			{ property: 'og:description', content: HOME_DESCRIPTION },
			{ property: 'og:url', content: SITE_ORIGIN },
			{ property: 'og:image', content: `${SITE_ORIGIN}/api/og/home` },
			{ property: 'og:image:type', content: 'image/png' },
			{ property: 'og:image:width', content: '1200' },
			{ property: 'og:image:height', content: '630' },
			{ name: 'twitter:card', content: 'summary_large_image' },
			{ name: 'twitter:title', content: HOME_TITLE },
			{ name: 'twitter:description', content: HOME_DESCRIPTION },
			{ name: 'twitter:image', content: `${SITE_ORIGIN}/api/og/home` },
		],
	}),
	component: ServiceHubPage,
})
