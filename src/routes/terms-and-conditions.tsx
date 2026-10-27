import { createFileRoute } from '@tanstack/react-router'
import { TermsAndConditionsPage } from '#/features/platform/legal-pages'
import { SITE_ORIGIN } from '#/lib/site'

export const Route = createFileRoute('/terms-and-conditions')({
	head: () => ({
		meta: [
			{ title: 'Terms and Conditions | Carepath' },
			{ name: 'description', content: 'The terms for using Carepath, reviewing provider profiles, and requesting appointments.' },
		],
		links: [{ rel: 'canonical', href: `${SITE_ORIGIN}/terms-and-conditions` }],
	}),
	component: TermsAndConditionsPage,
})
