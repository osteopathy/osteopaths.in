import { createFileRoute } from '@tanstack/react-router'
import { PlatformAboutPage } from '#/features/platform/about'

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
		links: [{ rel: 'canonical', href: 'https://wellbeing.qo1.workers.dev/brand' }],
	}),
	component: PlatformAboutPage,
})
