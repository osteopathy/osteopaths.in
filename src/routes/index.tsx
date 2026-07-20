import Form from '#/components/form'
import { Link } from '@tanstack/react-router'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: App })

function App() {
	return (
		<main className="px-4 pb-8 pt-14">
			<div className='p-4'>
				<Form fields={{ 'name': { type: 'text' } }} onSubmit={(data) => {
					console.log(data);
				}} />
			</div>
			<section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{[
					[
						'Type-Safe Routing',
						'Routes and links stay in sync across every page.',
					],
					[
						'Server Functions',
						'Call server code from your UI without creating API boilerplate.',
					],
					[
						'Streaming by Default',
						'Ship progressively rendered responses for faster experiences.',
					],
					[
						'Tailwind Native',
						'Design quickly with utility-first styling and reusable tokens.',
					],
				].map(([title, desc], index) => (
					<article
						key={title}
						className="island-shell feature-card rise-in rounded-2xl p-5"
						style={{ animationDelay: `${index * 90 + 80}ms` }}
					>
						<h2 className="mb-2 text-base font-semibold text-[var(--sea-ink)]">
							{title}
						</h2>
						<p className="m-0 text-sm text-[var(--sea-ink-soft)]">{desc}</p>
					</article>
				))}
			</section>

			<section className="island-shell mt-8 rounded-2xl p-6">
				<p className="island-kicker mb-2">Osteopathy MVP</p>
				<p className="mb-4 text-sm text-[var(--sea-ink-soft)]">
					Start with osteopath onboarding and public directory views.
					{' '}
					<Link to="/onboarding/osteopath" className="font-semibold text-[var(--sea-ink)] underline underline-offset-4">
						Apply as osteopath
					</Link>
					{' '}or{' '}
					<Link to="/search" className="font-semibold text-[var(--sea-ink)] underline underline-offset-4">
						Browse directory
					</Link>
				</p>
				<ul className="m-0 list-disc space-y-2 pl-5 text-sm text-[var(--sea-ink-soft)]">
					<li>
						Visit <code>/onboarding/osteopath</code> to submit an onboarding application.
					</li>
					<li>
						Track application state in <code>/onboarding/status</code>.
					</li>
					<li>
						Find active profiles in <code>/search</code> and open <code>/{'{username}'}</code> pages.
					</li>
				</ul>
			</section>
		</main>
	)
}
