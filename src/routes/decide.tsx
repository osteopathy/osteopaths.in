import { createFileRoute } from '@tanstack/react-router'
import { DecisionBoardPage } from '#/features/platform/decision-board'

// TEMP: remove with src/features/platform/decision-board and the temp plugin in vite.config.ts.
export const Route = createFileRoute('/decide')({
	head: () => ({
		meta: [{ title: 'Decision board | Carepath' }, { name: 'robots', content: 'noindex, nofollow' }],
	}),
	component: DecisionBoardPage,
})
