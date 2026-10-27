import { createFileRoute } from '@tanstack/react-router'
import { PrivacyPolicyPage } from '#/features/platform/legal-pages'
import { SITE_ORIGIN } from '#/lib/site'

export const Route = createFileRoute('/privacy-policy')({
	head: () => ({
		meta: [
			{ title: 'Privacy Policy | Carepath' },
			{ name: 'description', content: 'How Carepath handles information across the directory, booking requests, and provider workspace.' },
		],
		links: [{ rel: 'canonical', href: `${SITE_ORIGIN}/privacy-policy` }],
	}),
	component: PrivacyPolicyPage,
})
