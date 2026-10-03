import { createFileRoute } from '@tanstack/react-router'
import { LaunchPlanPage } from '#/features/platform/launch-plan'

export const Route = createFileRoute('/launch-plan')({
	head: () => ({
		meta: [
			{ title: 'Launch plan | Carepath' },
			{ name: 'description', content: 'A 15-week plan to launch Carepath in one city: preparation, milestones, traffic, provider onboarding and social media.' },
			{ name: 'robots', content: 'noindex, nofollow' },
		],
	}),
	component: LaunchPlanPage,
})
