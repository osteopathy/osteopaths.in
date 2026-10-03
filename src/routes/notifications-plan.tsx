import { createFileRoute } from '@tanstack/react-router'
import { NotificationsPlanPage } from '#/features/platform/notifications-plan'

export const Route = createFileRoute('/notifications-plan')({
	head: () => ({
		meta: [
			{ title: 'Notification plan | Carepath' },
			{ name: 'description', content: 'Every WhatsApp and email notification Carepath should send, to choose from and export.' },
			{ name: 'robots', content: 'noindex, nofollow' },
		],
	}),
	component: NotificationsPlanPage,
})
