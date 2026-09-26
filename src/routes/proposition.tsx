import { createFileRoute } from '@tanstack/react-router'
import { PropositionPage } from '#/features/platform/proposition'

export const Route = createFileRoute('/proposition')({
	head: () => ({
		meta: [
			{ title: 'Proposition | Carepath' },
			{
				name: 'description',
				content: 'What Carepath offers independent practitioners and their clients, and how it changes the way the work is done.',
			},
			{ name: 'robots', content: 'noindex, nofollow' },
		],
	}),
	component: PropositionPage,
})
