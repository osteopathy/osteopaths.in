import { ServiceHubPage } from '#/features/services/hub-page'
import { visibleServicesQueryOptions } from '#/features/services/directory.query-options'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
	loader: ({ context }) => context.queryClient.ensureQueryData(visibleServicesQueryOptions()),
	head: () => ({
		meta: [
			{ title: 'Find a Service Provider Near You | osteopaths.in' },
			{
				name: 'description',
				content: 'Browse every service on the platform and step into the directory that fits what you need.',
			},
		],
	}),
	component: ServiceHubPage,
})
