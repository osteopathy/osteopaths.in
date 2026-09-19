import { createFileRoute } from '@tanstack/react-router'
import { KAAL_GYAN_SLUG } from '#/features/services/kaal-gyan-about-page'
import { KaalGyanPresentationPage } from '#/features/services/kaal-gyan-presentation-page'

/**
 * The scroll-through presentation is written for one Service, so like
 * `/$service/about` it only renders for that Service. It is a shareable deck,
 * not a page to be found through search.
 */
export const Route = createFileRoute('/$service/presentation')({
	head: ({ params }) => ({
		meta: [
			{ title: params.service === KAAL_GYAN_SLUG ? 'Kaal Gyan on Carepath | Presentation' : 'Presentation | Carepath' },
			{ name: 'robots', content: 'noindex,nofollow' },
		],
	}),
	component: PresentationRoute,
})

function PresentationRoute() {
	const { service } = Route.useParams()
	if (service === KAAL_GYAN_SLUG) return <KaalGyanPresentationPage />
	return (
		<main className="flex min-h-svh items-center justify-center p-6">
			<section className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
				<h1 className="text-lg font-semibold">This page isn't available</h1>
				<p className="mt-2 text-sm text-muted-foreground">{`"${service}" doesn't have a presentation.`}</p>
			</section>
		</main>
	)
}
