import { ServiceHubPage } from '#/features/services/hub-page'
import { allProvidersSearchQueryOptions, visibleServicesQueryOptions } from '#/features/services/directory.query-options'
import { createFileRoute } from '@tanstack/react-router'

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
			{ title: 'Find a Service Provider Near You | Carepath' },
			{
				name: 'description',
				content: 'Browse every service on the platform and step into the directory that fits what you need.',
			},
		],
	}),
	component: ServiceHubPage,
})
