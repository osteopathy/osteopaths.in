import { createFileRoute } from '@tanstack/react-router'
import { TermsAndConditionsPage } from '#/features/platform/legal-pages'

export const Route = createFileRoute('/terms-and-conditions')({
	head: () => ({
		meta: [
			{ title: 'Terms and Conditions | Carepath' },
			{ name: 'description', content: 'The terms for using Carepath, reviewing provider profiles, and requesting appointments.' },
		],
		links: [{ rel: 'canonical', href: 'http://localhost:3000/terms-and-conditions' }],
	}),
	component: TermsAndConditionsPage,
})
