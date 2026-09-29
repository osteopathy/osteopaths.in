import { createFileRoute } from '@tanstack/react-router'
import { PartnerEmailPage } from '#/features/platform/partner-email'

export const Route = createFileRoute('/partner-email')({
	head: () => ({
		meta: [
			{ title: 'Partner Email Draft | Carepath' },
			{
				name: 'description',
				content: 'A Gmail-friendly, editable email draft for opening a conversation with a prospective partner.',
			},
			{ name: 'robots', content: 'noindex, nofollow' },
		],
	}),
	component: PartnerEmailPage,
})
