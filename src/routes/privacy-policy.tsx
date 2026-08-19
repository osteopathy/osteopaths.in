import { createFileRoute } from '@tanstack/react-router'
import { PrivacyPolicyPage } from '#/features/platform/legal-pages'

export const Route = createFileRoute('/privacy-policy')({
	head: () => ({
		meta: [
			{ title: 'Privacy Policy | osteopaths.in' },
			{ name: 'description', content: 'How osteopaths.in handles information across the directory, booking requests, and provider workspace.' },
		],
		links: [{ rel: 'canonical', href: 'https://osteopaths.in/privacy-policy' }],
	}),
	component: PrivacyPolicyPage,
})
