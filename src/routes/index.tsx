import { OsteopathyLandingPage } from '#/features/osteopathy/landing-page'
import { osteopathDirectoryQueryOptions } from '#/features/osteopathy/directory.query-options'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
	loader: ({ context }) => context.queryClient.ensureQueryData(osteopathDirectoryQueryOptions()),
	head: () => ({
		meta: [
			{ title: 'Find an Osteopath Near You | osteopaths.in' },
			{
				name: 'description',
				content: 'Compare active osteopath public profiles by location, experience, services, and practice details.',
			},
		],
	}),
	component: OsteopathyLandingPage,
})
