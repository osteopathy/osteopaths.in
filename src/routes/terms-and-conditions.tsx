import { createFileRoute } from '@tanstack/react-router'
import { TermsAndConditionsPage } from '#/features/platform/legal-pages'

export const Route = createFileRoute('/terms-and-conditions')({
	head: () => ({
		meta: [
			{ title: 'Terms and Conditions | osteopaths.in' },
			{ name: 'description', content: 'The terms for using osteopaths.in, reviewing provider profiles, and requesting appointments.' },
		],
		links: [{ rel: 'canonical', href: 'https://osteopaths.in/terms-and-conditions' }],
	}),
	component: TermsAndConditionsPage,
})
