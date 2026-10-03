import { createFileRoute } from '@tanstack/react-router'
import { LaunchRisksPage } from '#/features/platform/launch-risks'

export const Route = createFileRoute('/launch-risks')({
	head: () => ({
		meta: [
			{ title: 'Launch risks | Carepath' },
			{ name: 'description', content: 'Legal and practical blockers to a Carepath launch in India, with answers, sources and questions for a lawyer.' },
			{ name: 'robots', content: 'noindex, nofollow' },
		],
	}),
	component: LaunchRisksPage,
})
