import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import ThemeToggle from '#/components/ThemeToggle'

export const KAAL_GYAN_SLUG = 'kaal-gyan'

const OFFICIAL_SITE = 'https://kaalgyan.artofliving.org/'
const ART_OF_LIVING_SITE = 'https://www.artofliving.org/'
const GURUDEV_VIDEO = 'https://www.youtube.com/watch?v=dQqWcM5MQDo'

/** Everything quoted here is the official Kaal Gyan site's own wording. */
const siteQuotes = [
	{
		quote: 'Discover clarity when uncertainty clouds your path. Scanning reveals what you need to know, when you need it most.',
		label: 'The promise',
		context: 'How the official site introduces Kaal Gyan. It is a description of the offering, not a claim that has been independently tested.',
	},
	{
		quote: 'Tapping into the intuitive space, scanners go beyond subjective information to provide clear, unbiased insights on problems you may be facing.',
		label: 'Intuitive guidance',
		context: 'How the site describes what a scanner does. Scanners are the practitioners who give Kaal Gyan sessions.',
	},
	{
		quote: 'We embrace a universal approach, making sure that insights are inclusive, compassionate, and accessible to all individuals.',
		label: 'A universal approach',
		context: 'The site’s stated intention for who Kaal Gyan is for.',
	},
] as const

const pillars = [
	['01', 'Intuitive Guidance', 'Tapping into the intuitive space, scanners go beyond subjective information to provide clear, unbiased insights on problems you may be facing.'],
	['02', '1:1 Sessions', 'Within 10–12 minutes, the scanner will connect with your past, present and future to provide personalized guidance.'],
	['03', 'Flexible Scheduling', 'A digital platform connects you with scanners globally, so you can experience scanning in an intimate in-person session or at home.'],
	['04', 'Universal Approach', 'Insights are meant to be inclusive, compassionate, and accessible to all individuals.'],
] as const

const focusAreas = [
	['Clarity', 'Support when a decision or a situation feels uncertain.'],
	['Health', 'Guidance on how you are feeling. It is never a diagnosis and never a replacement for medical care.'],
	['Wealth', 'Perspective on money and livelihood questions. It is not financial advice.'],
	['Relationships', 'Insight into the people and bonds that matter to you.'],
	['Career', 'Direction when you are weighing work and life-path choices.'],
] as const

const sessionSteps = [
	['Book', 'Choose a scanner and a time. Sessions are booked one to one.'],
	['Connect', 'Meet in person or from home. The platform connects you with scanners around the world.'],
	['Scan', 'The scanner connects with your past, present and future. This takes about 10–12 minutes.'],
	['Receive', 'You leave with personalised guidance. What you do with it stays your decision.'],
] as const

export function KaalGyanAboutPage() {
	const [activeQuote, setActiveQuote] = useState(0)
	const quote = siteQuotes[activeQuote]

	const showPreviousQuote = () => setActiveQuote((current) => (current - 1 + siteQuotes.length) % siteQuotes.length)
	const showNextQuote = () => setActiveQuote((current) => (current + 1) % siteQuotes.length)

	return (
		<main className="min-h-screen overflow-hidden bg-[#fbf6ea] text-[#1d1b3a] dark:bg-[#15142b] dark:text-[#f3ecd9]">
			<div className="mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-8">
				<header className="flex items-center justify-between border-b border-[#1d1b3a]/15 pb-5 dark:border-white/15">
					<a href="#top" className="flex items-center gap-3 no-underline">
						<span className="grid size-10 place-items-center rounded-full bg-[#f0a83a] text-lg font-black text-[#1d1b3a]">K</span>
						<span className="text-sm font-bold uppercase tracking-[0.14em]">Kaal Gyan</span>
					</a>
					<nav className="hidden items-center gap-6 text-sm font-semibold md:flex" aria-label="Kaal Gyan navigation">
						<a href="#idea" className="transition-colors hover:text-[#a35c00] dark:hover:text-[#f5c46b]">The idea</a>
						<a href="#approach" className="transition-colors hover:text-[#a35c00] dark:hover:text-[#f5c46b]">Approach</a>
						<a href="#focus" className="transition-colors hover:text-[#a35c00] dark:hover:text-[#f5c46b]">Focus areas</a>
						<a href="#session" className="transition-colors hover:text-[#a35c00] dark:hover:text-[#f5c46b]">A session</a>
						<a href="#boundaries" className="transition-colors hover:text-[#a35c00] dark:hover:text-[#f5c46b]">Boundaries</a>
					</nav>
					<div className="flex items-center gap-3">
						<Link to="/$service" params={{ service: KAAL_GYAN_SLUG }} className="hidden min-h-10 items-center justify-center rounded-full bg-[#1d1b3a] px-4 py-2 text-sm font-bold text-white no-underline transition-transform hover:-translate-y-0.5 lg:inline-flex dark:bg-[#f0a83a] dark:text-[#1d1b3a]">Find a scanner</Link>
						<a href="#sources" className="hidden text-sm font-bold text-[#a35c00] underline-offset-4 hover:underline dark:text-[#f5c46b] sm:inline">Sources</a>
						<ThemeToggle />
					</div>
				</header>

				<section id="top" className="relative grid gap-8 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-16">
					<div className="relative z-10">
						<p className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#f0a83a] px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-[#1d1b3a]">
							Intuitive guidance · Art of Living
						</p>
						<h1 className="max-w-4xl font-[Georgia,serif] text-6xl leading-[0.92] tracking-[-0.045em] sm:text-8xl">
							Discover <em className="text-[#a35c00] dark:text-[#f5c46b]">clarity</em> when uncertainty clouds your path.
						</h1>
						<p className="mt-7 max-w-2xl text-lg leading-8 text-[#55527a] dark:text-[#cfc8e6] sm:text-xl">
							Kaal Gyan is a one-to-one scanning session in which a trained scanner offers guidance on your past, present and future.
						</p>
						<div className="mt-8 flex flex-wrap gap-3">
							<a href="#idea" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#1d1b3a] px-6 py-3 text-sm font-bold text-white no-underline transition-transform hover:-translate-y-0.5 dark:bg-[#f0a83a] dark:text-[#1d1b3a]">Start exploring</a>
							<Link to="/$service" params={{ service: KAAL_GYAN_SLUG }} className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#1d1b3a]/20 px-6 py-3 text-sm font-bold text-[#1d1b3a] no-underline transition-colors hover:bg-white dark:border-white/20 dark:text-[#f3ecd9] dark:hover:bg-white/10">Find a scanner</Link>
						</div>
					</div>
					<div className="relative min-h-88 overflow-hidden rounded-[2rem] bg-[#3b3670] p-6 shadow-[18px_18px_0_#f0a83a] dark:bg-[#2b2758] sm:min-h-112 sm:p-8" aria-hidden="true">
						<div className="flex h-full min-h-72 flex-col justify-between rounded-[1.4rem] border border-[#f0a83a]/40 p-6 text-[#f3ecd9]">
							<p className="text-xs font-black uppercase tracking-[0.2em] text-[#f5c46b]">One session, three horizons</p>
							<ol className="space-y-4 font-[Georgia,serif] text-4xl leading-none sm:text-5xl">
								<li className="text-[#f3ecd9]/55">Past</li>
								<li className="text-[#f5c46b]">Present</li>
								<li className="text-[#f3ecd9]/55">Future</li>
							</ol>
							<p className="max-w-56 text-sm font-semibold leading-6">About 10–12 minutes, one to one, in person or at home.</p>
						</div>
					</div>
				</section>

				<div className="grid gap-3 border-y border-[#1d1b3a]/15 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#55527a] dark:border-white/15 dark:text-[#cfc8e6] sm:grid-cols-3">
					<a href="#idea" className="rounded-lg bg-[#d9d3f0] px-4 py-3 text-[#1d1b3a] no-underline transition-transform hover:-translate-y-0.5">01 / The idea <span className="float-right">↘</span></a>
					<a href="#approach" className="rounded-lg bg-[#f6d58a] px-4 py-3 text-[#1d1b3a] no-underline transition-transform hover:-translate-y-0.5">02 / The approach <span className="float-right">↘</span></a>
					<a href="#focus" className="rounded-lg bg-[#f1b8a0] px-4 py-3 text-[#1d1b3a] no-underline transition-transform hover:-translate-y-0.5">03 / Focus areas <span className="float-right">↘</span></a>
				</div>

				<section id="definition" className="grid gap-8 py-16 lg:grid-cols-[0.7fr_1.3fr] lg:py-24">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#a35c00] dark:text-[#f5c46b]">The short version</p>
						<h2 className="mt-4 max-w-sm font-[Georgia,serif] text-4xl leading-tight sm:text-5xl">An intuitive practice, offered through Art of Living.</h2>
					</div>
					<div className="space-y-6 text-base leading-8 text-[#55527a] dark:text-[#cfc8e6] sm:text-lg">
						<p>Kaal Gyan is an intuitive guidance and scanning service offered through the Art of Living. Its practitioners are called <strong className="text-[#1d1b3a] dark:text-white">scanners</strong>, also known as Kaal Gyanis or time scanners.</p>
						<p>Art of Living founder Gurudev Sri Sri Ravi Shankar has spoken about time scanners: practitioners who can read a person’s past and glimpse their future.</p>
						<div className="rounded-xl bg-[#f0a83a]/40 px-5 py-4 text-sm leading-7 text-[#1d1b3a]">Kaal Gyan is a spiritual and intuitive practice. It is not a medical, legal, or financial service, and this page describes it in its own organisation’s words rather than claiming scientific proof.</div>
					</div>
				</section>

				<section id="idea" className="grid gap-6 rounded-[2rem] bg-[#1d1b3a] p-6 text-[#fbf6ea] sm:gap-8 sm:p-9 lg:grid-cols-[0.7fr_1.3fr] lg:p-11">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#f5c46b]">01 / The idea</p>
						<h2 className="mt-4 max-w-md font-[Georgia,serif] text-5xl leading-[0.95] sm:text-6xl">Insight from your past, present and future.</h2>
						<p className="mt-6 max-w-md text-sm leading-7 text-[#cfc8e6]">These are the official site’s own words about what Kaal Gyan is and who it is for. They describe the offering and are not independent evidence.</p>
					</div>
					<div aria-live="polite" className="flex min-w-0 flex-col justify-between border-l border-[#f0a83a]/50 pl-6 sm:pl-10">
						<div>
							<p className="text-xs font-black uppercase tracking-[0.16em] text-[#f5c46b]">{quote.label}</p>
							<blockquote className="mt-4">
								<p className="font-[Georgia,serif] text-3xl leading-[1.08] text-[#e6dfff] sm:text-4xl">“{quote.quote}”</p>
								<footer className="mt-5 text-sm leading-6 text-[#cfc8e6]">
									<cite className="font-bold not-italic text-[#fbf6ea]">kaalgyan.artofliving.org</cite>
								</footer>
							</blockquote>
							<p className="mt-5 max-w-2xl text-sm leading-7 text-[#cfc8e6]">{quote.context}</p>
							<a href={OFFICIAL_SITE} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-sm font-bold text-[#f5c46b] underline decoration-2 underline-offset-4">Open the official site ↗</a>
						</div>
						<div className="mt-7 flex items-center justify-between gap-4">
							<div className="flex gap-2" aria-label="Quote slides">
								{siteQuotes.map((item, index) => (
									<button key={item.label} type="button" aria-label={`Show quote ${index + 1} of ${siteQuotes.length}`} aria-current={index === activeQuote} onClick={() => setActiveQuote(index)} className={`size-3 rounded-full border border-[#f0a83a] transition-transform ${index === activeQuote ? 'scale-125 bg-[#f0a83a]' : 'bg-transparent'}`} />
								))}
							</div>
							<div className="flex gap-2">
								<button type="button" onClick={showPreviousQuote} aria-label="Previous quote" className="grid size-11 place-items-center rounded-full border border-[#f0a83a]/60 text-xl text-[#cfc8e6] transition-colors hover:bg-[#f0a83a] hover:text-[#1d1b3a]">←</button>
								<button type="button" onClick={showNextQuote} aria-label="Next quote" className="grid size-11 place-items-center rounded-full bg-[#f0a83a] text-xl text-[#1d1b3a] transition-transform hover:-translate-y-0.5">→</button>
							</div>
						</div>
					</div>
				</section>

				<section id="approach" className="py-16 sm:py-24">
					<div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
						<div>
							<p className="text-sm font-black uppercase tracking-[0.18em] text-[#a35c00] dark:text-[#f5c46b]">02 / The approach</p>
							<h2 className="mt-4 max-w-2xl font-[Georgia,serif] text-5xl leading-none sm:text-6xl">Four things that shape a session.</h2>
						</div>
						<p className="max-w-sm text-sm leading-7 text-[#55527a] dark:text-[#cfc8e6]">Adapted from how the official site presents Kaal Gyan. What a session feels like differs from person to person and from scanner to scanner.</p>
					</div>
					<div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
						{pillars.map(([number, title, description], index) => (
							<article key={title} className={`min-h-52 rounded-[1.5rem] p-6 text-[#1d1b3a] ${index % 3 === 0 ? 'bg-[#f6d58a]' : index % 3 === 1 ? 'bg-[#d9d3f0]' : 'bg-[#f1b8a0]'}`}>
								<p className="text-sm font-black">{number}</p>
								<h3 className="mt-10 text-2xl font-black">{title}</h3>
								<p className="mt-2 text-sm leading-6 text-[#1d1b3a]/75">{description}</p>
							</article>
						))}
					</div>
				</section>

				<section id="focus" className="grid gap-8 border-t border-[#1d1b3a]/15 py-16 dark:border-white/15 sm:py-24 lg:grid-cols-2">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#a35c00] dark:text-[#f5c46b]">03 / Focus areas</p>
						<h2 className="mt-4 max-w-lg font-[Georgia,serif] text-5xl leading-none sm:text-6xl">Scanning is offered for five kinds of questions.</h2>
						<p className="mt-6 max-w-lg text-base leading-8 text-[#55527a] dark:text-[#cfc8e6]">The official site lists clarity, health, wealth, relationships and career. Treat any guidance you receive as one perspective to weigh, alongside the advice of qualified professionals.</p>
					</div>
					<div className="space-y-3">
						{focusAreas.map(([title, description], index) => (
							<details key={title} className="group border-b border-[#1d1b3a]/20 py-4 dark:border-white/15" open={index === 0}>
								<summary className="flex cursor-pointer list-none items-center justify-between text-lg font-black">{title}<span className="text-2xl font-normal text-[#a35c00] transition-transform group-open:rotate-45 dark:text-[#f5c46b]">+</span></summary>
								<p className="mt-3 max-w-xl pr-10 text-sm leading-7 text-[#55527a] dark:text-[#cfc8e6]">{description}</p>
							</details>
						))}
					</div>
				</section>

				<section id="session" className="rounded-[2rem] bg-[#f0a83a] p-7 text-[#1d1b3a] sm:p-12 lg:p-16">
					<p className="text-sm font-black uppercase tracking-[0.18em] text-[#1d1b3a]/70">04 / A session, step by step</p>
					<h2 className="mt-4 max-w-2xl font-[Georgia,serif] text-5xl leading-none sm:text-6xl">Short, one to one, and unhurried by design.</h2>
					<ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
						{sessionSteps.map(([title, description], index) => (
							<li key={title} className="rounded-[1.5rem] bg-[#fbf6ea]/70 p-6">
								<p className="text-sm font-black">{String(index + 1).padStart(2, '0')}</p>
								<h3 className="mt-8 text-2xl font-black">{title}</h3>
								<p className="mt-2 text-sm leading-6 text-[#1d1b3a]/80">{description}</p>
							</li>
						))}
					</ol>
				</section>

				<section id="boundaries" className="grid gap-8 py-16 sm:py-24 lg:grid-cols-[1.2fr_0.8fr]">
					<div className="rounded-[2rem] bg-[#3b3670] p-7 text-[#fbf6ea] sm:p-12">
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#f5c46b]">05 / Boundaries, honestly</p>
						<h2 className="mt-4 max-w-xl font-[Georgia,serif] text-5xl leading-none sm:text-6xl">Guidance, not a guarantee.</h2>
						<div className="mt-6 max-w-xl space-y-5 text-base leading-8 text-[#fbf6ea]/85">
							<p>Kaal Gyan is intuitive and spiritual guidance. This page does not present clinical or scientific evidence for it, and the experiences shared on the official site are personal accounts, not proof of outcomes.</p>
							<p>It is not a substitute for medical, legal, or financial advice. For urgent or worsening health symptoms, seek medical care first, and keep the decisions about your life your own.</p>
						</div>
					</div>
					<div className="rounded-[2rem] border-2 border-[#1d1b3a] bg-white p-7 dark:border-white dark:bg-[#1d1b3a] sm:p-10">
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#a35c00] dark:text-[#f5c46b]">Before you book</p>
						<h2 className="mt-4 font-[Georgia,serif] text-4xl leading-tight">Ask, then decide.</h2>
						<p className="mt-5 text-sm leading-7 text-[#55527a] dark:text-[#cfc8e6]">Questions about preparing, fees, rescheduling, confidentiality and repeat sessions are answered in the FAQ on the official site. This page does not restate them, so you get the organisation’s current answer.</p>
						<a href={OFFICIAL_SITE} target="_blank" rel="noreferrer" className="mt-5 inline-flex font-black text-[#a35c00] underline decoration-2 underline-offset-4 dark:text-[#f5c46b]">Read the official FAQ ↗</a>
					</div>
				</section>

				<section id="directory" className="border-t border-[#1d1b3a]/15 py-16 dark:border-white/15 sm:py-24">
					<div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
						<div>
							<p className="text-sm font-black uppercase tracking-[0.18em] text-[#a35c00] dark:text-[#f5c46b]">06 / On this platform</p>
							<h2 className="mt-4 max-w-lg font-[Georgia,serif] text-5xl leading-none sm:text-6xl">Meet scanners, or become one.</h2>
						</div>
						<p className="max-w-2xl text-base leading-8 text-[#55527a] dark:text-[#cfc8e6]">Browse the scanners listed here, or apply to be listed yourself. Applications are reviewed before a profile goes live.</p>
					</div>
					<div className="mt-10 grid gap-3 sm:grid-cols-3">
						<Link to="/$service" params={{ service: KAAL_GYAN_SLUG }} className="rounded-[1.5rem] bg-[#f6d58a] p-6 text-[#1d1b3a] no-underline transition-transform hover:-translate-y-0.5">
							<span className="text-sm font-black uppercase tracking-[0.12em]">For clients</span>
							<span className="mt-8 block text-xl font-black">Find a scanner →</span>
						</Link>
						<Link to="/$service/onboarding" params={{ service: KAAL_GYAN_SLUG }} className="rounded-[1.5rem] bg-[#d9d3f0] p-6 text-[#1d1b3a] no-underline transition-transform hover:-translate-y-0.5">
							<span className="text-sm font-black uppercase tracking-[0.12em]">For scanners</span>
							<span className="mt-8 block text-xl font-black">Apply to be listed →</span>
						</Link>
						<a href={OFFICIAL_SITE} target="_blank" rel="noreferrer" className="rounded-[1.5rem] bg-[#f1b8a0] p-6 text-[#1d1b3a] no-underline transition-transform hover:-translate-y-0.5">
							<span className="text-sm font-black uppercase tracking-[0.12em]">Official site</span>
							<span className="mt-8 block text-xl font-black">Book on Art of Living ↗</span>
						</a>
					</div>
				</section>

				<section id="sources" className="border-t border-[#1d1b3a]/15 py-12 dark:border-white/15 sm:py-16">
					<div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
						<div>
							<p className="text-sm font-black uppercase tracking-[0.18em] text-[#a35c00] dark:text-[#f5c46b]">Sources & further reading</p>
							<h2 className="mt-4 font-[Georgia,serif] text-4xl sm:text-5xl">Start with the sources.</h2>
						</div>
						<div className="flex max-w-xl flex-wrap gap-x-5 gap-y-3 text-sm font-bold text-[#55527a] dark:text-[#cfc8e6]">
							<a href={OFFICIAL_SITE} target="_blank" rel="noreferrer" className="underline decoration-[#f0a83a] decoration-2 underline-offset-4">Kaal Gyan, official site ↗</a>
							<a href={GURUDEV_VIDEO} target="_blank" rel="noreferrer" className="underline decoration-[#f0a83a] decoration-2 underline-offset-4">Gurudev on time scanners (video) ↗</a>
							<a href={ART_OF_LIVING_SITE} target="_blank" rel="noreferrer" className="underline decoration-[#f0a83a] decoration-2 underline-offset-4">Art of Living ↗</a>
						</div>
					</div>
					<div className="mt-10 flex flex-wrap gap-3">
						<Link to="/$service" params={{ service: KAAL_GYAN_SLUG }} className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#1d1b3a] px-6 py-3 text-sm font-bold text-white no-underline transition-transform hover:-translate-y-0.5 dark:bg-[#f0a83a] dark:text-[#1d1b3a]">Find a scanner</Link>
						<a href="#top" className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#1d1b3a]/20 px-6 py-3 text-sm font-bold no-underline dark:border-white/20">Back to top</a>
					</div>
				</section>
			</div>
		</main>
	)
}
