import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import ThemeToggle from '#/components/ThemeToggle'
import { visibleServiceBySlugQueryOptions } from '#/features/services/directory.query-options'
import type { PublicServiceSummary } from '#/features/services/directory.server'
import { KAAL_GYAN_SLUG, KaalGyanAboutPage } from '#/features/services/kaal-gyan-about-page'

const SITE_ORIGIN = 'https://wellbeing.qo1.workers.dev'

/**
 * The rich "Osteopathy Wiki" essay below (history, historical quotes, NICE
 * guidance, etc.) is genuinely osteopathy-specific content, not a template —
 * there is no generic substitute for it, so this route can only render it
 * for the one Service it was actually written about. Kaal Gyan likewise has
 * its own dedicated page (see `kaal-gyan-about-page.tsx`). Every other
 * Service gets an honest, minimal page built from its own DB record instead
 * of either fabricating equivalent content or showing another Service's by
 * mistake.
 */
const OSTEOPATHY_SLUG = 'osteopathy'

export const Route = createFileRoute('/$service/about')({
	loader: async ({ context, params }) => {
		if (params.service === OSTEOPATHY_SLUG || params.service === KAAL_GYAN_SLUG) return { service: null }
		const service = await context.queryClient.ensureQueryData(
			visibleServiceBySlugQueryOptions(params.service),
		)
		return { service }
	},
	head: ({ params, loaderData }) => {
		const canonicalUrl = `${SITE_ORIGIN}/${encodeURIComponent(params.service)}/about`
		if (params.service === OSTEOPATHY_SLUG) {
			return {
				meta: [
					{ title: 'About Osteopathy | Carepath' },
					{
						name: 'description',
						content: 'Learn what osteopathy means in different countries, how osteopathic care is practised, and where to find reliable sources.',
					},
				],
				links: [{ rel: 'canonical', href: canonicalUrl }],
			}
		}
		if (params.service === KAAL_GYAN_SLUG) {
			return {
				meta: [
					{ title: 'About Kaal Gyan | Carepath' },
					{
						name: 'description',
						content: 'Learn what Kaal Gyan is, how a one-to-one scanning session works, what it is offered for, and where its limits lie.',
					},
				],
				links: [{ rel: 'canonical', href: canonicalUrl }],
			}
		}
		const service = loaderData?.service
		const title = service ? `About ${service.name} | Carepath` : 'About | Carepath'
		const description = service?.description || `Learn more about ${params.service} on Carepath.`
		return {
			meta: [{ title }, { name: 'description', content: description }],
			links: [{ rel: 'canonical', href: canonicalUrl }],
		}
	},
	component: AboutPage,
})

function AboutPage() {
	const { service: serviceParam } = Route.useParams()
	const { service } = Route.useLoaderData()
	if (serviceParam === OSTEOPATHY_SLUG) return <OsteopathyAboutPage />
	if (serviceParam === KAAL_GYAN_SLUG) return <KaalGyanAboutPage />
	return <GenericServiceAboutPage serviceSlug={serviceParam} service={service} />
}

function GenericServiceAboutPage({
	serviceSlug,
	service,
}: {
	serviceSlug: string
	service: PublicServiceSummary | null
}) {
	return (
		<main className="flex min-h-svh items-center justify-center p-6">
			<section className="w-full max-w-2xl rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:p-10">
				{service ? (
					<>
						<h1 className="text-2xl font-semibold text-foreground">About {service.name}</h1>
						<p className="mt-4 text-base leading-7 text-muted-foreground">{service.description}</p>
					</>
				) : (
					<>
						<h1 className="text-lg font-semibold text-foreground">This page isn't available</h1>
						<p className="mt-2 text-sm text-muted-foreground">
							{`"${serviceSlug}" doesn't have an about page right now.`}
						</p>
					</>
				)}
				<Link
					to="/$service"
					params={{ service: serviceSlug }}
					className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-foreground px-6 py-2 text-sm font-bold text-background no-underline"
				>
					Browse the {service?.name ?? serviceSlug} directory
				</Link>
			</section>
		</main>
	)
}

const historicalQuotes = [
	{
		quote: 'The Osteopath should find health.',
		author: 'Andrew Taylor Still',
		work: 'The Philosophy of Osteopathy',
		year: '1899, p. 28',
		context: 'Still framed this as the osteopath’s professional aim. It records nineteenth-century philosophy, not a modern claim about clinical effectiveness.',
		source: 'https://archive.org/details/philosophyofoste00stil',
	},
	{
		quote: 'The course of study from a purely educational standpoint is intensely interesting, while the application of the knowledge thus gained is infinitely more fascinating.',
		author: 'Irene Harwood',
		work: 'Woman in Osteopathy, Journal of Osteopathy',
		year: '1899, vol. 6, no. 4, p. 142',
		context: 'Harwood described the study and practice of osteopathy as engaging and meaningful. This is a historical reflection on professional life, not modern evidence about treatment.',
		source: 'https://archive.org/details/IAPSOP-journal_of_osteopathy_v6_n4_1899_september',
	},
	{
		quote: 'Our work is a continual source of delight and comfort, but occasionally we meet situations which are more than usually gratifying.',
		author: 'Irene Harwood',
		work: 'Woman in Osteopathy, Journal of Osteopathy',
		year: '1899, vol. 6, no. 4, p. 142',
		context: 'Harwood wrote about the emotional rewards she found in osteopathic work. This is a personal historical account, not a claim about clinical outcomes.',
		source: 'https://archive.org/details/IAPSOP-journal_of_osteopathy_v6_n4_1899_september',
	},
	{
		quote: 'I wish to tell of the beauty, the peace, and the happiness which comes into the life of a woman in Osteopathy.',
		author: 'Irene Harwood',
		work: 'Woman in Osteopathy, Journal of Osteopathy',
		year: '1899, vol. 6, no. 4, p. 144',
		context: 'Harwood offered encouragement to women entering the profession. The passage reflects the aspirations and gendered language of its period.',
		source: 'https://archive.org/details/IAPSOP-journal_of_osteopathy_v6_n4_1899_september',
	},
] as const

function OsteopathyAboutPage() {
	const [activeQuote, setActiveQuote] = useState(0)
	const quote = historicalQuotes[activeQuote]

	const showPreviousQuote = () => {
		setActiveQuote((current) => (current - 1 + historicalQuotes.length) % historicalQuotes.length)
	}

	const showNextQuote = () => {
		setActiveQuote((current) => (current + 1) % historicalQuotes.length)
	}

	return (
		<main className="min-h-screen overflow-hidden bg-[#f5f7ef] text-[#193b35] dark:bg-[#10231d] dark:text-[#eef3e8]">
			<div className="mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-8">
				<header className="flex items-center justify-between border-b border-[#193b35]/15 pb-5 dark:border-white/15">
					<a href="#top" className="flex items-center gap-3 no-underline">
						<span className="grid size-10 place-items-center rounded-full bg-[#d9e879] text-lg font-black text-[#193b35]">O</span>
						<span className="text-sm font-bold uppercase tracking-[0.14em]">Osteopathy Wiki</span>
					</a>
					<nav className="hidden items-center gap-6 text-sm font-semibold md:flex" aria-label="Wiki navigation">
						<a href="#origins" className="transition-colors hover:text-[#2f8068]">Origins</a>
						<a href="#techniques" className="transition-colors hover:text-[#2f8068]">Techniques</a>
						<a href="#people" className="transition-colors hover:text-[#2f8068]">People</a>
						<a href="#evidence" className="transition-colors hover:text-[#2f8068]">Evidence</a>
						<a href="#healing-consciousness" className="transition-colors hover:text-[#2f8068]">Consciousness</a>
					</nav>
					<div className="flex items-center gap-3">
						<Link to="/" className="hidden min-h-10 items-center justify-center rounded-full bg-[#193b35] px-4 py-2 text-sm font-bold text-white no-underline transition-transform hover:-translate-y-0.5 lg:inline-flex dark:bg-[#d9e879] dark:text-[#193b35]">Find an osteopath</Link>
						<a href="#sources" className="hidden text-sm font-bold text-[#2f8068] underline-offset-4 hover:underline dark:text-[#8dd2ba] sm:inline">Sources</a>
						<ThemeToggle />
					</div>
				</header>

				<section id="top" className="relative grid gap-8 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-16">
					<div className="relative z-10">
						<p className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#d9e879] px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-[#193b35]">
							The living body, mapped
						</p>
						<h1 className="max-w-4xl font-[Georgia,serif] text-6xl leading-[0.92] tracking-[-0.045em] sm:text-8xl">
							Osteopathy is a way of seeing the <em className="text-[#2f8068]">whole</em> body.
						</h1>
						<p className="mt-7 max-w-2xl text-lg leading-8 text-[#4f6d63] dark:text-[#b9d0c5] sm:text-xl">
							A living wiki about the history, ideas, hands-on techniques, people, and evidence behind osteopathy.
						</p>
						<div className="mt-8 flex flex-wrap gap-3">
							<a href="#definition" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#193b35] px-6 py-3 text-sm font-bold text-white no-underline transition-transform hover:-translate-y-0.5 dark:bg-[#d9e879] dark:text-[#193b35]">Start exploring</a>
							<Link to="/" className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#193b35]/20 px-6 py-3 text-sm font-bold text-[#193b35] no-underline transition-colors hover:bg-white dark:border-white/20 dark:text-[#eef3e8] dark:hover:bg-white/10">Find an osteopath</Link>
						</div>
					</div>
					<div className="relative min-h-88 overflow-hidden rounded-[2rem] bg-[#2f8068] p-4 shadow-[18px_18px_0_#d9e879] dark:bg-[#245e50] sm:min-h-112">
						<img src="/Woman%20holding%20man's%20arm.jpg" alt="A practitioner assessing a person's shoulder" className="h-full min-h-80 w-full rounded-[1.4rem] object-cover dark:opacity-90" />
						<div className="absolute bottom-8 left-8 max-w-56 rounded-2xl bg-[#193b35] p-4 text-sm font-semibold leading-6 text-white shadow-xl">
							Body, mind, and health are not separate chapters.
						</div>
					</div>
				</section>

				<div className="grid gap-3 border-y border-[#193b35]/15 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#4f6d63] dark:border-white/15 dark:text-[#b9d0c5] sm:grid-cols-3">
					<a href="#origins" className="rounded-lg bg-[#b9d0c5] px-4 py-3 text-[#193b35] no-underline transition-transform hover:-translate-y-0.5">01 / Origins & ideas <span className="float-right">↘</span></a>
					<a href="#techniques" className="rounded-lg bg-[#d9e879] px-4 py-3 text-[#193b35] no-underline transition-transform hover:-translate-y-0.5">02 / Techniques <span className="float-right">↘</span></a>
					<a href="#people" className="rounded-lg bg-[#8dd2ba] px-4 py-3 text-[#193b35] no-underline transition-transform hover:-translate-y-0.5">03 / People & practice <span className="float-right">↘</span></a>
				</div>

				<section id="definition" className="grid gap-8 py-16 lg:grid-cols-[0.7fr_1.3fr] lg:py-24">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">The short version</p>
						<h2 className="mt-4 max-w-sm font-[Georgia,serif] text-4xl leading-tight sm:text-5xl">A practice with more than one meaning.</h2>
					</div>
					<div className="space-y-6 text-base leading-8 text-[#4f6d63] dark:text-[#b9d0c5] sm:text-lg">
						<p>In some countries, osteopathy is a regulated manual-therapy profession focused mainly on movement, pain, function, hands-on care, and exercise guidance.</p>
						<p>In the United States, <strong className="text-[#193b35] dark:text-white">osteopathic medicine</strong> means physician medicine practised by Doctors of Osteopathic Medicine, or DOs. A DO is a licensed physician who may use osteopathic manipulative treatment as one part of comprehensive medical care.</p>
						<div className="rounded-xl bg-[#d9e879]/45 px-5 py-4 text-sm leading-7 text-[#193b35]">Definitions, protected titles, registration, and scope vary by country. Always check the practitioner’s local credentials.</div>
					</div>
				</section>

				<section id="origins" className="grid gap-6 rounded-[2rem] bg-[#193b35] p-6 text-[#f5f7ef] sm:gap-8 sm:p-9 lg:grid-cols-[0.7fr_1.3fr] lg:p-11">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#d9e879]">01 / Origins & ideas</p>
						<h2 className="mt-4 max-w-md font-[Georgia,serif] text-5xl leading-[0.95] sm:text-6xl">A movement born in the late nineteenth century.</h2>
						<p className="mt-6 max-w-md text-sm leading-7 text-[#b9d0c5]">Andrew Taylor Still (1828-1917) founded osteopathy in the United States. His books are primary historical sources: valuable records of his ideas, but not modern evidence or clinical guidance.</p>
					</div>
					<div aria-live="polite" className="flex min-w-0 flex-col justify-between border-l border-[#8dd2ba]/50 pl-6 sm:pl-10">
						<div>
							<p className="text-xs font-black uppercase tracking-[0.16em] text-[#d9e879]">Voices from the archive</p>
							<blockquote className="mt-4">
								<p className="font-[Georgia,serif] text-3xl leading-[1.08] text-[#b9d0c5] sm:text-4xl">“{quote.quote}”</p>
								<footer className="mt-5 text-sm leading-6 text-[#b9d0c5]">
									<cite className="font-bold not-italic text-[#f5f7ef]">{quote.author}</cite> · {quote.work}, {quote.year}
								</footer>
							</blockquote>
							<p className="mt-5 max-w-2xl text-sm leading-7 text-[#b9d0c5]">{quote.context}</p>
							<a href={quote.source} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-sm font-bold text-[#d9e879] underline decoration-2 underline-offset-4">Open primary source ↗</a>
						</div>
						<div className="mt-7 flex items-center justify-between gap-4">
							<div className="flex gap-2" aria-label="Quote slides">
								{historicalQuotes.map((item, index) => (
									<button key={item.author} type="button" aria-label={`Show quote ${index + 1} of ${historicalQuotes.length}`} aria-current={index === activeQuote} onClick={() => setActiveQuote(index)} className={`size-3 rounded-full border border-[#8dd2ba] transition-transform ${index === activeQuote ? 'scale-125 bg-[#d9e879]' : 'bg-transparent'}`} />
								))}
							</div>
							<div className="flex gap-2">
								<button type="button" onClick={showPreviousQuote} aria-label="Previous quote" className="grid size-11 place-items-center rounded-full border border-[#8dd2ba]/60 text-xl text-[#b9d0c5] transition-colors hover:bg-[#8dd2ba] hover:text-[#193b35]">←</button>
								<button type="button" onClick={showNextQuote} aria-label="Next quote" className="grid size-11 place-items-center rounded-full bg-[#d9e879] text-xl text-[#193b35] transition-transform hover:-translate-y-0.5">→</button>
							</div>
						</div>
					</div>
				</section>

				<section id="techniques" className="py-16 sm:py-24">
					<div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
						<div>
							<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">02 / The toolkit</p>
							<h2 className="mt-4 max-w-2xl font-[Georgia,serif] text-5xl leading-none sm:text-6xl">Touch, movement, conversation.</h2>
						</div>
						<p className="max-w-sm text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">Techniques vary by practitioner, training, and local scope. They are examples, not a guaranteed treatment menu. Some practitioners also describe visceral mobilisation or manipulation, but these approaches are not universal and should not be presented as treatment for internal disease.</p>
					</div>
					<div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{[
							['01', 'Stretching', 'Stretching is a gentle, controlled practice that lengthens muscles and surrounding soft tissues, helping the body move more freely through its available range of motion. Regular stretching can support muscle flexibility, joint mobility, posture, and overall movement quality.'],
							['02', 'Mobilisation', 'Mobilisation is a gentle, controlled manual technique used to improve the movement of joints and surrounding tissues. It involves specific, rhythmic or sustained movements applied within a joint’s comfortable range of motion to help restore mobility and support optimal movement.'],
							['03', 'Manipulation', 'Manipulation is a precise, controlled hands-on technique used in osteopathy to influence the movement and function of different structures within the body. Depending on the individual’s needs, it may be applied to joints, muscles, fascia, and visceral structures (organs and their surrounding tissues) to support their natural mobility and functional relationships.'],
						].map(([number, title, description], index) => (
							<article key={title} className={`min-h-52 rounded-[1.5rem] p-6 text-[#193b35] ${index % 3 === 0 ? 'bg-[#d9e879]' : index % 3 === 1 ? 'bg-[#b9d0c5]' : 'bg-[#8dd2ba]'}`}>
								<p className="text-sm font-black">{number}</p>
								<h3 className="mt-10 text-2xl font-black">{title}</h3>
								<p className="mt-2 text-sm leading-6 text-[#193b35]/75">{description}</p>
							</article>
						))}
					</div>
				</section>

				<section id="people" className="grid gap-8 border-t border-[#193b35]/15 py-16 dark:border-white/15 sm:py-24 lg:grid-cols-2">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">03 / People & practice</p>
						<h2 className="mt-4 max-w-lg font-[Georgia,serif] text-5xl leading-none sm:text-6xl">Different bodies. Different contexts.</h2>
						<p className="mt-6 max-w-lg text-base leading-8 text-[#4f6d63] dark:text-[#b9d0c5]">Adults commonly seek care for back, neck, shoulder, joint, muscle, sports, and movement problems. Pregnancy, children, older adults, and people with complex health conditions need individual clinical screening.</p>
					</div>
					<div className="space-y-3">
						{[
							['Everyday movement', 'Stiffness, restricted function, posture, and self-management support.'],
							['Sport & work', 'Injury recovery and the physical demands of work, training, or daily life.'],
							['Life stages', 'Care for children, pregnancy, and older adults depends on training and clinical judgment.'],
						].map(([title, description], index) => (
							<details key={title} className="group border-b border-[#193b35]/20 py-4 dark:border-white/15" open={index === 0}>
								<summary className="flex cursor-pointer list-none items-center justify-between text-lg font-black">{title}<span className="text-2xl font-normal text-[#2f8068] transition-transform group-open:rotate-45">+</span></summary>
								<p className="mt-3 max-w-xl pr-10 text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">{description}</p>
							</details>
						))}
					</div>
				</section>

				<section id="evidence" className="grid gap-8 rounded-[2rem] bg-[#d9e879] p-7 text-[#193b35] sm:p-12 lg:grid-cols-[0.8fr_1.2fr] lg:p-16">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#193b35]/70">04 / Evidence, honestly</p>
						<h2 className="mt-4 max-w-md font-[Georgia,serif] text-5xl leading-none sm:text-6xl">Useful care needs useful boundaries.</h2>
					</div>
					<div className="space-y-6 text-base leading-8 text-[#193b35]/80">
						<p>NICE recommends considering manual therapy for low back pain with or without sciatica only as part of a treatment package that includes exercise. That is a specific, bounded recommendation, not proof that osteopathy treats every condition.</p>
						<p>Some people may feel sore for 24-48 hours after treatment. Tell your practitioner if treatment is painful, and do not use complementary care as a substitute for medical evaluation or prescribed treatment.</p>
						<a href="https://www.nice.org.uk/guidance/ng59/chapter/Recommendations" target="_blank" rel="noreferrer" className="inline-flex font-black text-[#2f8068] underline decoration-2 underline-offset-4">Read the NICE guidance ↗</a>
					</div>
				</section>

				<section className="grid gap-8 py-16 sm:py-24 lg:grid-cols-[1.2fr_0.8fr]">
					<div className="rounded-[2rem] bg-[#2f8068] p-7 text-[#f5f7ef] sm:p-12">
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#d9e879]">05 / Care boundary</p>
						<h2 className="mt-4 max-w-xl font-[Georgia,serif] text-5xl leading-none sm:text-6xl">Not for emergencies.</h2>
						<p className="mt-6 max-w-xl text-base leading-8 text-[#f5f7ef]/85">For severe, sudden, or worsening symptoms, major trauma, or symptoms that concern you, seek urgent medical care first. Osteopathy should not delay investigation or treatment for serious conditions.</p>
					</div>
					<div className="rounded-[2rem] border-2 border-[#193b35] bg-white p-7 dark:border-white dark:bg-[#193b35] sm:p-10">
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">Keep reading</p>
						<h2 className="mt-4 font-[Georgia,serif] text-4xl leading-tight">A first visit is a conversation before it is a technique.</h2>
						<p className="mt-5 text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">Your history, goals, movement, and consent shape what happens next. You can ask questions, pause, or decline a step.</p>
					</div>
				</section>

				<section id="global" className="border-t border-[#193b35]/15 py-16 dark:border-white/15 sm:py-24">
					<div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
						<div>
							<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">06 / Osteopathy worldwide</p>
							<h2 className="mt-4 max-w-lg font-[Georgia,serif] text-5xl leading-none sm:text-6xl">A global practice, shaped by local context.</h2>
						</div>
						<div>
							<p className="max-w-2xl text-base leading-8 text-[#4f6d63] dark:text-[#b9d0c5]">Osteopathy is practised and recognised in many parts of the world. Training, regulation, protected titles, and scope vary by country, so local organisations are the best place to understand how osteopathy is defined and practised.</p>
							<p className="mt-5 text-xl font-[Georgia,serif] leading-8 text-[#193b35] dark:text-[#eef3e8]">Let’s see what osteopathic organisations around the world have to say:</p>
						</div>
					</div>
					<div className="mt-10 grid gap-3 sm:grid-cols-3">
						<a href="https://osteopathic.org/what-is-osteopathic-medicine/what-is-a-do/" target="_blank" rel="noreferrer" className="rounded-[1.5rem] bg-[#d9e879] p-6 text-[#193b35] no-underline transition-transform hover:-translate-y-0.5">
							<span className="text-sm font-black uppercase tracking-[0.12em]">United States</span>
							<span className="mt-8 block text-xl font-black">American Osteopathic Association ↗</span>
						</a>
						<a href="https://www.osteopathy.org.uk/for-patients/about-osteopathy/what-is-osteopathy/" target="_blank" rel="noreferrer" className="rounded-[1.5rem] bg-[#b9d0c5] p-6 text-[#193b35] no-underline transition-transform hover:-translate-y-0.5">
							<span className="text-sm font-black uppercase tracking-[0.12em]">United Kingdom</span>
							<span className="mt-8 block text-xl font-black">General Osteopathic Council ↗</span>
						</a>
						<a href="https://www.healthdirect.gov.au/osteopathy" target="_blank" rel="noreferrer" className="rounded-[1.5rem] bg-[#8dd2ba] p-6 text-[#193b35] no-underline transition-transform hover:-translate-y-0.5">
							<span className="text-sm font-black uppercase tracking-[0.12em]">Australia</span>
							<span className="mt-8 block text-xl font-black">Healthdirect Australia ↗</span>
						</a>
					</div>
				</section>

				<section id="healing-consciousness" className="border-t border-[#193b35]/15 py-16 dark:border-white/15 sm:py-24">
					<div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
						<div>
							<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">07 / Healing & consciousness</p>
							<h2 className="mt-4 max-w-lg font-[Georgia,serif] text-5xl leading-none sm:text-6xl">A wider conversation about healing.</h2>
						</div>
						<div>
							<p className="max-w-2xl text-base leading-8 text-[#4f6d63] dark:text-[#b9d0c5]">During the International Osteopathy Convention 2025 at Sri Sri University, held to commemorate ten years of osteopathy education in India, osteopaths and healthcare practitioners from across the world came together for a profound dialogue with Gurudev Sri Sri Ravi Shankar.</p>
							<p className="mt-5 max-w-2xl text-base leading-8 text-[#4f6d63] dark:text-[#b9d0c5]">In this insightful session, Gurudev explores the deeper dimensions of healing and consciousness, offering perspectives that bridge ancient wisdom with contemporary healthcare practices. The conversation reflects on holistic wellbeing, the role of awareness in healing, and the integration of mind, body, and consciousness in modern medicine.</p>
						</div>
					</div>
					<div className="mt-10 grid gap-8 border-t border-[#193b35]/15 pt-8 dark:border-white/15 lg:mt-16 lg:grid-cols-[1.35fr_0.65fr] lg:items-center lg:gap-16 lg:pt-10">
						<div className="aspect-video overflow-hidden rounded-[1.5rem] bg-black ring-1 ring-[#193b35]/10 dark:ring-white/10">
							<iframe
								className="h-full w-full"
								src="https://www.youtube-nocookie.com/embed/zkNaRyscBNE"
								title="AGA on Healing and Consciousness | Gurudev Sri Sri Ravi Shankar"
								loading="lazy"
								allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
								allowFullScreen
							/>
						</div>
						<div className="lg:pt-3">
							<p className="text-sm font-black uppercase tracking-[0.16em] text-[#2f8068]">International Osteopathy Convention 2025</p>
							<p className="mt-4 text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">Sri Sri University, Odisha</p>
							<p className="mt-4 text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">This interaction marks a significant moment in the evolving discourse on integrative healthcare and global healing traditions.</p>
							<a href="https://youtu.be/zkNaRyscBNE?si=dxtw6pR1q_hcJrm2" target="_blank" rel="noreferrer" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#d9e879] px-5 py-2 text-sm font-bold text-[#193b35] no-underline transition-transform hover:-translate-y-0.5">Watch on YouTube ↗</a>
						</div>
					</div>
				</section>

				<section id="sources" className="border-t border-[#193b35]/15 py-12 dark:border-white/15 sm:py-16">
					<div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
						<div>
							<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">Sources & further reading</p>
							<h2 className="mt-4 font-[Georgia,serif] text-4xl sm:text-5xl">Start with the sources.</h2>
						</div>
						<div className="flex max-w-xl flex-wrap gap-x-5 gap-y-3 text-sm font-bold text-[#4f6d63] dark:text-[#b9d0c5]">
							<a href="https://archive.org/details/philosophyofoste00stil" target="_blank" rel="noreferrer" className="underline decoration-[#b9d0c5] decoration-2 underline-offset-4">Still, 1899 ↗</a>
						</div>
					</div>
					<div className="mt-10 flex flex-wrap gap-3">
						<Link to="/" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#193b35] px-6 py-3 text-sm font-bold text-white no-underline transition-transform hover:-translate-y-0.5 dark:bg-[#d9e879] dark:text-[#193b35]">Find an osteopath</Link>
						<a href="#top" className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#193b35]/20 px-6 py-3 text-sm font-bold no-underline dark:border-white/20">Back to top</a>
					</div>
				</section>
			</div>
		</main>
	)
}
