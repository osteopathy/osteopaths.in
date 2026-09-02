import { createFileRoute } from '@tanstack/react-router'
import { ProviderValuePage } from '#/features/platform/provider-value'

export const Route = createFileRoute('/providers')({
	head: () => ({
		meta: [
			{ title: 'For Providers | osteopaths.in' },
			{
				name: 'description',
				content:
					'Why osteopaths.in is built for providers: get discovered by clients already looking for your care, run a transparent practice, and keep 100% of what you earn — no commission, no monthly fee.',
			},
			{ name: 'robots', content: 'noindex, nofollow' },
		],
	}),
	component: ProviderValuePage,
})
