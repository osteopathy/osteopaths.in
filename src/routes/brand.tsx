import { createFileRoute } from '@tanstack/react-router'
import { PlatformAboutPage } from '#/features/platform/about'
import { SITE_ORIGIN } from '#/lib/site'

export const Route = createFileRoute('/brand')({
	head: () => ({
		meta: [
			{ title: 'Platform Features & Roadmap | Carepath' },
			{
				name: 'description',
				content:
					'Everything Carepath gives your practice today — clients, appointments, online booking, offerings, availability, booking policies, locations, public profile, inbox, community chat, and events — plus what is coming next.',
			},
		],
		links: [{ rel: 'canonical', href: `${SITE_ORIGIN}/brand` }],
	}),
	component: PlatformAboutPage,
})
