import { createFileRoute } from '@tanstack/react-router'
import { PlatformAboutPage } from '#/features/platform/about'

export const Route = createFileRoute('/brand')({
	head: () => ({
		meta: [
			{ title: 'Platform Features & Roadmap | osteopaths.in' },
			{
				name: 'description',
				content:
					'Everything osteopaths.in gives your practice today — clients, appointments, online booking, offerings, availability, locations, public profile, inbox, and events — plus what is coming next.',
			},
		],
		links: [{ rel: 'canonical', href: 'https://osteopaths.in/brand' }],
	}),
	component: PlatformAboutPage,
})
