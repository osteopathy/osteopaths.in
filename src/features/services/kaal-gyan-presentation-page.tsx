import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import {
	AnimatePresence,
	MotionConfig,
	animate,
	motion,
	useInView,
	useMotionValueEvent,
	useReducedMotion,
	useScroll,
	useSpring,
	useTransform,
	type MotionValue,
	type Variants,
} from 'motion/react'
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { PROVIDER_APP_MODULE_CATALOGUE } from '#/features/provider-app/navigation'
import { KAAL_GYAN_SLUG } from './kaal-gyan-about-page'
import {
	FIT_STATUS_LABEL,
	OFFICIAL_SITE,
	SESSION_MINUTES,
	adminCapabilities,
	approvalModes,
	bookingPolicies,
	fitRows,
	focusAreas,
	journey,
	liveLinks,
	nextSteps,
	paymentModes,
	pillars,
	type FitStatus,
} from './kaal-gyan-presentation-content'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

// Only inset the viewport vertically. A margin such as '-20%' also insets the
// left and right edges, so small elements near the left edge (a counter, say)
// would never count as "in view" and their animation would never start.
const IN_VIEW_MARGIN = '0px 0px -15% 0px'

const SLIDES = [
	{ id: 'top', label: 'Start' },
	{ id: 'what', label: 'What it is' },
	{ id: 'journey', label: 'The journey' },
	{ id: 'tour', label: 'In the product' },
	{ id: 'fit', label: 'How well it fits' },
	{ id: 'run', label: 'Running the Service' },
	{ id: 'next', label: 'What is next' },
	{ id: 'live', label: 'See it live' },
] as const

const STATUS_STYLE: Record<FitStatus, string> = {
	ready: 'bg-[#8fd6a8] text-[#10261a]',
	configurable: 'bg-[#f6d58a] text-[#2b2000]',
	gap: 'bg-[#f1b8a0] text-[#3a1408]',
}

const stagger: Variants = {
	hidden: {},
	show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
}
const rise: Variants = {
	hidden: { opacity: 0, y: 28 },
	show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
}

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
	return (
		<motion.div
			className={className}
			initial={{ opacity: 0, y: 32 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: IN_VIEW_MARGIN }}
			transition={{ duration: 0.7, ease: EASE, delay }}
		>
			{children}
		</motion.div>
	)
}

function Eyebrow({ children }: { children: ReactNode }) {
	return <p className="text-sm font-black uppercase tracking-[0.18em] text-[#f5c46b]">{children}</p>
}

function Heading({ children }: { children: ReactNode }) {
	return <h2 className="mt-4 max-w-3xl font-[Georgia,serif] text-5xl leading-[0.98] tracking-[-0.03em] sm:text-6xl">{children}</h2>
}

function CountUp({ to }: { to: number }) {
	const ref = useRef<HTMLSpanElement>(null)
	const inView = useInView(ref, { once: true, margin: IN_VIEW_MARGIN })
	const reduceMotion = useReducedMotion()
	const [value, setValue] = useState(reduceMotion ? to : 0)

	useEffect(() => {
		if (!inView) return
		if (reduceMotion) {
			setValue(to)
			return
		}
		const controls = animate(0, to, { duration: 1.4, ease: 'easeOut', onUpdate: (latest) => setValue(Math.round(latest)) })
		return () => controls.stop()
	}, [inView, to, reduceMotion])

	return <span ref={ref}>{value}</span>
}

function useActiveSlide() {
	const [active, setActive] = useState<string>(SLIDES[0].id)

	useEffect(() => {
		if (typeof IntersectionObserver === 'undefined') return
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
			},
			{ rootMargin: '-45% 0px -45% 0px' },
		)
		for (const slide of SLIDES) {
			const node = document.getElementById(slide.id)
			if (node) observer.observe(node)
		}
		return () => observer.disconnect()
	}, [])

	return [active, setActive] as const
}

function goToSlide(id: string) {
	document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function KaalGyanPresentationPage() {
	const { scrollYProgress } = useScroll()
	const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 })
	const [active, setActive] = useActiveSlide()

	// Presenter keys: arrow right / page down for the next slide, arrow left /
	// page up for the previous. Arrow up/down and space keep their normal scroll.
	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			const inEditableField = event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')
			if (event.metaKey || event.ctrlKey || event.altKey || inEditableField) return
			const forward = event.key === 'ArrowRight' || event.key === 'PageDown'
			const backward = event.key === 'ArrowLeft' || event.key === 'PageUp'
			if (!forward && !backward) return
			const index = SLIDES.findIndex((slide) => slide.id === active)
			const next = SLIDES[Math.min(SLIDES.length - 1, Math.max(0, index + (forward ? 1 : -1)))]
			event.preventDefault()
			setActive(next.id)
			goToSlide(next.id)
		}
		window.addEventListener('keydown', onKeyDown)
		return () => window.removeEventListener('keydown', onKeyDown)
	}, [active, setActive])

	return (
		<MotionConfig reducedMotion="user">
			<main className="relative min-h-screen overflow-x-clip bg-[#15142b] text-[#f3ecd9]">
				<motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-[#f0a83a]" aria-hidden="true" />
				<nav aria-label="Presentation slides" className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
					{SLIDES.map((slide) => (
						<button
							key={slide.id}
							type="button"
							aria-label={slide.label}
							aria-current={active === slide.id}
							title={slide.label}
							onClick={() => goToSlide(slide.id)}
							className={`size-3 rounded-full border border-[#f0a83a] transition-all ${active === slide.id ? 'scale-125 bg-[#f0a83a]' : 'bg-transparent hover:bg-[#f0a83a]/40'}`}
						/>
					))}
				</nav>

				<Hero />
				<WhatItIs />
				<Journey />
				<ProductTour />
				<FitMap />
				<RunningIt />
				<NextSteps />
				<SeeItLive />
			</main>
		</MotionConfig>
	)
}

function Hero() {
	const ref = useRef<HTMLElement>(null)
	const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
	const orbA = useTransform(scrollYProgress, [0, 1], [0, -180])
	const orbB = useTransform(scrollYProgress, [0, 1], [0, 120])
	const copy = useTransform(scrollYProgress, [0, 1], [0, -60])
	const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])
	const words = ['Kaal', 'Gyan,', 'made', 'bookable.']

	return (
		<section id="top" ref={ref} className="relative grid min-h-screen place-items-center overflow-hidden px-6">
			<motion.div style={{ y: orbA }} className="absolute -left-32 top-16 size-[28rem] rounded-full bg-[#3b3670] blur-3xl" aria-hidden="true" />
			<motion.div style={{ y: orbB }} className="absolute -right-24 bottom-10 size-[24rem] rounded-full bg-[#f0a83a]/40 blur-3xl" aria-hidden="true" />
			<motion.div style={{ y: copy, opacity: fade }} className="relative z-10 mx-auto max-w-5xl text-center">
				<motion.p
					initial={{ opacity: 0, y: 12 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6, ease: EASE }}
					className="mb-6 inline-flex rounded-full bg-[#f0a83a] px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-[#1d1b3a]"
				>
					Platform presentation
				</motion.p>
				<motion.h1 variants={stagger} initial="hidden" animate="show" className="font-[Georgia,serif] text-6xl leading-[0.92] tracking-[-0.045em] sm:text-8xl">
					{words.map((word, index) => (
						<Fragment key={word}>
							<motion.span variants={rise} className={`inline-block ${index === 3 ? 'text-[#f5c46b]' : ''}`}>
								{word}
							</motion.span>
							{index < words.length - 1 ? ' ' : null}
						</Fragment>
					))}
				</motion.h1>
				<motion.p
					initial={{ opacity: 0, y: 16 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.7, duration: 0.7, ease: EASE }}
					className="mx-auto mt-8 max-w-2xl text-lg leading-8 text-[#cfc8e6] sm:text-xl"
				>
					How the platform supports Kaal Gyan today, from finding a scanner to a {SESSION_MINUTES}-minute session, and where it does not yet.
				</motion.p>
				<motion.a
					href="#what"
					aria-label="Start the presentation"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ delay: 1.2 }}
					className="mt-12 inline-flex flex-col items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#f5c46b] no-underline"
				>
					Scroll
					<motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} aria-hidden="true">↓</motion.span>
				</motion.a>
			</motion.div>
		</section>
	)
}

function WhatItIs() {
	const stats: Array<{ label: string; value: ReactNode }> = [
		{ label: 'pillars', value: <CountUp to={pillars.length} /> },
		{ label: 'focus areas', value: <CountUp to={focusAreas.length} /> },
		{ label: 'minutes per session', value: SESSION_MINUTES },
	]

	return (
		<section id="what" className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
			<Reveal>
				<Eyebrow>01 / What Kaal Gyan is</Eyebrow>
				<Heading>Intuitive guidance, offered one to one.</Heading>
				<p className="mt-6 max-w-2xl text-base leading-8 text-[#cfc8e6] sm:text-lg">
					Kaal Gyan is an intuitive guidance and scanning service offered through Art of Living. These are the four ideas its official site is built on, in its own words.
				</p>
			</Reveal>
			<motion.ul variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: IN_VIEW_MARGIN }} className="mt-12 grid gap-4 md:grid-cols-2">
				{pillars.map((pillar, index) => (
					<motion.li key={pillar.title} variants={rise} whileHover={{ y: -6 }} className={`rounded-[1.5rem] p-6 text-[#1d1b3a] ${['bg-[#f6d58a]', 'bg-[#d9d3f0]', 'bg-[#f1b8a0]', 'bg-[#f6d58a]'][index]}`}>
						<p className="text-sm font-black">{String(index + 1).padStart(2, '0')}</p>
						<h3 className="mt-6 text-2xl font-black">{pillar.title}</h3>
						<p className="mt-2 text-sm leading-6 text-[#1d1b3a]/80">{pillar.text}</p>
					</motion.li>
				))}
			</motion.ul>
			<dl className="mt-14 grid gap-6 border-t border-white/15 pt-10 sm:grid-cols-3">
				{stats.map((stat) => (
					<Reveal key={stat.label} className="flex flex-col">
						<dt className="order-2 text-sm font-bold uppercase tracking-[0.14em] text-[#cfc8e6]">{stat.label}</dt>
						<dd className="font-[Georgia,serif] text-7xl leading-none text-[#f5c46b]">{stat.value}</dd>
					</Reveal>
				))}
			</dl>
			<p className="mt-10 text-xs text-[#cfc8e6]">
				Source:{' '}
				<a href={OFFICIAL_SITE} target="_blank" rel="noreferrer" className="font-bold text-[#f5c46b] underline underline-offset-4">kaalgyan.artofliving.org ↗</a>
			</p>
		</section>
	)
}

function JourneyStep({ index, title, text, progress }: { index: number; title: string; text: string; progress: MotionValue<number> }) {
	const start = index / journey.length
	const opacity = useTransform(progress, [start - 0.05, start + 0.12], [0.3, 1])
	const scale = useTransform(progress, [start - 0.05, start + 0.12], [0.8, 1])

	return (
		<motion.li style={{ opacity }} className="relative pt-10 md:pt-14">
			<motion.span style={{ scale }} className="absolute left-0 top-0 grid size-10 place-items-center rounded-full bg-[#f0a83a] text-sm font-black text-[#1d1b3a] md:top-[0.85rem]">
				{index + 1}
			</motion.span>
			<h3 className="text-xl font-black">{title}</h3>
			<p className="mt-2 max-w-52 text-sm leading-6 text-[#cfc8e6]">{text}</p>
		</motion.li>
	)
}

function Journey() {
	const ref = useRef<HTMLElement>(null)
	const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 65%'] })
	const line = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })

	return (
		<section id="journey" ref={ref} className="bg-[#1d1b3a] py-24 sm:py-32">
			<div className="mx-auto max-w-7xl px-6">
				<Reveal>
					<Eyebrow>02 / The seeker’s journey</Eyebrow>
					<Heading>From a link to a session, in five steps.</Heading>
				</Reveal>
				<div className="relative mt-16">
					<div className="absolute left-5 right-5 top-5 hidden h-0.5 bg-white/15 md:block" aria-hidden="true">
						<motion.div style={{ scaleX: line }} className="h-full origin-left bg-[#f0a83a]" />
					</div>
					<ol className="grid gap-8 md:grid-cols-5">
						{journey.map((step, index) => (
							<JourneyStep key={step.title} index={index} title={step.title} text={step.text} progress={scrollYProgress} />
						))}
					</ol>
				</div>
			</div>
		</section>
	)
}

const TOUR = [
	{ title: 'Find a scanner', text: 'A public directory for Kaal Gyan with country, state and city search. Every scanner has a public profile with their practice location, contact details and testimonials.' },
	{ title: 'Request a session', text: 'Seekers pick an offering and a slot from the scanner’s own availability. The scanner controls the notice period, the booking window, the daily limit and whether requests need approval.' },
	{ title: 'Run the practice', text: 'Approved scanners get the provider app: appointments, clients, inbox, payments and more, all scoped to their own Kaal Gyan profile.' },
] as const

function ProductTour() {
	const ref = useRef<HTMLElement>(null)
	const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
	const [step, setStep] = useState(0)
	useMotionValueEvent(scrollYProgress, 'change', (value) => setStep(Math.min(TOUR.length - 1, Math.floor(value * TOUR.length))))
	const fill = useSpring(scrollYProgress, { stiffness: 100, damping: 26 })

	return (
		<section id="tour" ref={ref} className="relative h-[320vh]">
			<div className="sticky top-0 flex min-h-screen items-center overflow-hidden px-6 py-5 sm:py-10">
				<div className="mx-auto grid w-full max-w-7xl gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-10">
					<div>
						<Eyebrow>03 / In the product</Eyebrow>
						<div className="mt-6 flex gap-5">
							<div className="relative w-1 shrink-0 rounded-full bg-white/15" aria-hidden="true">
								<motion.div style={{ scaleY: fill }} className="absolute inset-0 origin-top rounded-full bg-[#f0a83a]" />
							</div>
							<div className="min-h-36 lg:min-h-64">
								<ol className="mb-4 flex gap-2 text-xs font-black uppercase tracking-[0.14em] lg:mb-6">
									{TOUR.map((item, index) => (
										<li key={item.title} className={`rounded-full px-3 py-1 transition-colors ${index === step ? 'bg-[#f0a83a] text-[#1d1b3a]' : 'bg-white/10 text-[#cfc8e6]'}`}>{index + 1}</li>
									))}
								</ol>
								<AnimatePresence mode="wait">
									<motion.div key={step} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.35, ease: EASE }}>
										<h2 className="font-[Georgia,serif] text-4xl leading-none sm:text-5xl lg:text-6xl">{TOUR[step].title}</h2>
										<p className="mt-3 max-w-md text-sm leading-7 text-[#cfc8e6] sm:text-base sm:leading-8 lg:mt-5">{TOUR[step].text}</p>
									</motion.div>
								</AnimatePresence>
							</div>
						</div>
					</div>
					<div className="relative mx-auto w-full max-w-xl">
						<AnimatePresence mode="wait">
							<motion.div key={step} initial={{ opacity: 0, scale: 0.96, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98, y: -20 }} transition={{ duration: 0.4, ease: EASE }}>
								{step === 0 ? <DirectoryMock /> : step === 1 ? <BookingMock /> : <AppMock />}
							</motion.div>
						</AnimatePresence>
						<p className="mt-4 text-center text-xs text-[#cfc8e6]">Illustration of the live screens, not a screenshot.</p>
					</div>
				</div>
			</div>
		</section>
	)
}

function Frame({ address, children }: { address: string; children: ReactNode }) {
	return (
		<div className="overflow-hidden rounded-2xl border border-white/15 bg-[#fbf6ea] text-[#1d1b3a] shadow-[14px_14px_0_#f0a83a]">
			<div className="flex items-center gap-2 border-b border-[#1d1b3a]/10 bg-[#efe6cf] px-4 py-2.5" aria-hidden="true">
				<span className="size-2.5 rounded-full bg-[#f1b8a0]" />
				<span className="size-2.5 rounded-full bg-[#f6d58a]" />
				<span className="size-2.5 rounded-full bg-[#8fd6a8]" />
				<span className="ml-3 rounded-full bg-white/70 px-3 py-0.5 text-xs font-semibold">{address}</span>
			</div>
			<div className="p-4 sm:p-5">{children}</div>
		</div>
	)
}

function DirectoryMock() {
	return (
		<Frame address="carepath.app/kaal-gyan">
			<motion.div variants={stagger} initial="hidden" animate="show">
				<motion.div variants={rise} className="flex flex-wrap gap-2 text-xs font-bold">
					{['Country', 'State', 'City'].map((label) => <span key={label} className="rounded-full border border-[#1d1b3a]/20 bg-white px-3 py-1.5">{label} ▾</span>)}
				</motion.div>
				<div className="mt-3 space-y-2 sm:mt-4 sm:space-y-3">
					{[0, 1, 2].map((card) => (
						<motion.div key={card} variants={rise} className="flex items-center gap-3 rounded-xl border border-[#1d1b3a]/10 bg-white p-2.5 sm:gap-4 sm:p-3">
							<span className="size-10 shrink-0 rounded-full bg-[#d9d3f0] sm:size-12" />
							<span className="min-w-0 flex-1">
								<span className="block h-3 w-32 rounded bg-[#1d1b3a]/80" />
								<span className="mt-2 block h-2.5 w-24 rounded bg-[#1d1b3a]/25" />
								<span className="mt-2 flex gap-1.5">
									{focusAreas.slice(card, card + 2).map((area) => <span key={area} className="rounded-full bg-[#f6d58a] px-2 py-0.5 text-[10px] font-bold">{area}</span>)}
								</span>
							</span>
							<span className="rounded-full bg-[#1d1b3a] px-3 py-1.5 text-[11px] font-bold text-white">View</span>
						</motion.div>
					))}
				</div>
			</motion.div>
		</Frame>
	)
}

function BookingMock() {
	const slots = ['10:00', '10:15', '10:30', '10:45', '11:00', '11:15']

	return (
		<Frame address="carepath.app/scanner-name">
			<motion.div variants={stagger} initial="hidden" animate="show">
				<motion.p variants={rise} className="text-sm font-black">Request a session</motion.p>
				<motion.p variants={rise} className="mt-1 text-xs text-[#1d1b3a]/70">Scan · 15 min</motion.p>
				<motion.div variants={rise} className="mt-4 flex gap-2 text-xs font-bold">
					{['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, index) => (
						<span key={day} className={`rounded-lg px-3 py-2 ${index === 1 ? 'bg-[#1d1b3a] text-white' : 'border border-[#1d1b3a]/20 bg-white'}`}>{day}</span>
					))}
				</motion.div>
				<motion.div variants={rise} className="mt-3 grid grid-cols-3 gap-2 text-xs font-bold">
					{slots.map((slot, index) => (
						<motion.span
							key={slot}
							animate={index === 2 ? { backgroundColor: ['#ffffff', '#f0a83a', '#f0a83a'], scale: [1, 1.06, 1.06] } : undefined}
							transition={{ delay: 1, duration: 0.6 }}
							className="rounded-lg border border-[#1d1b3a]/20 bg-white px-3 py-2 text-center"
						>
							{slot}
						</motion.span>
					))}
				</motion.div>
				<motion.div variants={rise} className="mt-4 flex flex-wrap gap-1.5">
					{bookingPolicies.map((policy) => <span key={policy} className="rounded-full bg-[#d9d3f0] px-2.5 py-1 text-[10px] font-bold">{policy}</span>)}
				</motion.div>
				<motion.span variants={rise} className="mt-4 inline-flex rounded-full bg-[#1d1b3a] px-4 py-2 text-xs font-bold text-white">Send request</motion.span>
			</motion.div>
		</Frame>
	)
}

function AppMock() {
	return (
		<Frame address="carepath.app/kaal-gyan/dashboard">
			<motion.ul variants={stagger} initial="hidden" animate="show" className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
				{PROVIDER_APP_MODULE_CATALOGUE.map((module, index) => (
					<motion.li key={module.id} variants={rise} className={`flex aspect-[5/4] flex-col items-center justify-center gap-1 rounded-xl p-1.5 text-center text-[11px] font-bold sm:aspect-square sm:gap-1.5 sm:p-2 ${['bg-[#f6d58a]', 'bg-[#d9d3f0]', 'bg-[#f1b8a0]'][index % 3]}`}>
						<HugeiconsIcon icon={module.icon} className="size-5" aria-hidden="true" />
						{module.label}
					</motion.li>
				))}
			</motion.ul>
		</Frame>
	)
}

function FitMap() {
	const counts = (['ready', 'configurable', 'gap'] as const).map((status) => ({
		status,
		count: fitRows.filter((row) => row.status === status).length,
	}))

	return (
		<section id="fit" className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
			<Reveal>
				<Eyebrow>04 / How well it fits</Eyebrow>
				<Heading>What Kaal Gyan promises, next to what the platform does today.</Heading>
				<p className="mt-6 max-w-2xl text-base leading-8 text-[#cfc8e6] sm:text-lg">Each row starts from the official site’s own wording. Where the product does not cover a need, it says so.</p>
			</Reveal>
			<div className="mt-10 flex flex-wrap gap-3">
				{counts.map(({ status, count }) => (
					<Reveal key={status}>
						<span className={`inline-flex items-baseline gap-2 rounded-full px-4 py-2 text-sm font-black ${STATUS_STYLE[status]}`}>
							<span className="font-[Georgia,serif] text-2xl leading-none"><CountUp to={count} /></span>
							{FIT_STATUS_LABEL[status]}
						</span>
					</Reveal>
				))}
			</div>
			<motion.ul variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: IN_VIEW_MARGIN }} className="mt-8 divide-y divide-white/12 border-y border-white/12">
				{fitRows.map((row) => (
					<motion.li key={row.need} variants={rise} className="grid gap-3 py-5 md:grid-cols-[1fr_1.3fr_auto] md:items-start md:gap-8">
						<p className="text-sm font-bold leading-6 text-[#f5c46b]">{row.need}</p>
						<p className="text-sm leading-7 text-[#e6dfff]">{row.support}</p>
						<span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-black ${STATUS_STYLE[row.status]}`}>{FIT_STATUS_LABEL[row.status]}</span>
					</motion.li>
				))}
			</motion.ul>
		</section>
	)
}

function ChipGroup({ title, items }: { title: string; items: readonly string[] }) {
	return (
		<div>
			<p className="text-xs font-black uppercase tracking-[0.16em] text-[#f5c46b]">{title}</p>
			<motion.ul variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="mt-3 flex flex-wrap gap-2">
				{items.map((item) => (
					<motion.li key={item} variants={rise} className="rounded-full bg-[#d9d3f0] px-3.5 py-1.5 text-sm font-bold text-[#1d1b3a]">{item}</motion.li>
				))}
			</motion.ul>
		</div>
	)
}

function RunningIt() {
	return (
		<section id="run" className="bg-[#1d1b3a] py-24 sm:py-32">
			<div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-2">
				<div>
					<Reveal>
						<Eyebrow>05 / Running the Service</Eyebrow>
						<Heading>Scanners set the rules. Admins keep the Service in shape.</Heading>
					</Reveal>
					<Reveal delay={0.1} className="mt-10 space-y-8">
						<ChipGroup title="Booking rules a scanner controls" items={bookingPolicies} />
						<ChipGroup title="Approval of requests" items={approvalModes} />
						<ChipGroup title="Payment" items={paymentModes} />
					</Reveal>
				</div>
				<motion.ul variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: IN_VIEW_MARGIN }} className="grid content-center gap-4 sm:grid-cols-2">
					{adminCapabilities.map((capability, index) => (
						<motion.li key={capability.title} variants={rise} whileHover={{ y: -6 }} className={`rounded-[1.5rem] p-6 text-[#1d1b3a] ${['bg-[#f6d58a]', 'bg-[#d9d3f0]', 'bg-[#f1b8a0]', 'bg-[#f6d58a]'][index]}`}>
							<p className="text-xs font-black uppercase tracking-[0.14em] text-[#1d1b3a]/70">Platform admin</p>
							<h3 className="mt-6 text-xl font-black">{capability.title}</h3>
							<p className="mt-2 text-sm leading-6 text-[#1d1b3a]/80">{capability.text}</p>
						</motion.li>
					))}
				</motion.ul>
			</div>
		</section>
	)
}

function NextSteps() {
	return (
		<section id="next" className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
			<Reveal>
				<Eyebrow>06 / What is next</Eyebrow>
				<Heading>Three gaps worth closing for Kaal Gyan.</Heading>
				<p className="mt-6 max-w-2xl text-base leading-8 text-[#cfc8e6] sm:text-lg">Proposals for discussion. None is scheduled yet.</p>
			</Reveal>
			<motion.ul variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: IN_VIEW_MARGIN }} className="mt-12 grid gap-4 md:grid-cols-3">
				{nextSteps.map((step, index) => (
					<motion.li key={step.title} variants={rise} whileHover={{ y: -6 }} className="rounded-[1.5rem] border-2 border-dashed border-[#f0a83a]/60 p-6">
						<p className="text-sm font-black text-[#f5c46b]">Proposed · {String(index + 1).padStart(2, '0')}</p>
						<h3 className="mt-6 text-2xl font-black">{step.title}</h3>
						<p className="mt-2 text-sm leading-7 text-[#cfc8e6]">{step.text}</p>
					</motion.li>
				))}
			</motion.ul>
		</section>
	)
}

function SeeItLive() {
	return (
		<section id="live" className="relative overflow-hidden bg-[#f0a83a] px-6 py-24 text-[#1d1b3a] sm:py-32">
			<div className="mx-auto max-w-5xl text-center">
				<Reveal>
					<p className="text-sm font-black uppercase tracking-[0.18em] text-[#1d1b3a]/70">07 / See it live</p>
					<h2 className="mt-4 font-[Georgia,serif] text-6xl leading-[0.95] tracking-[-0.035em] sm:text-7xl">See what is running today.</h2>
				</Reveal>
				<Reveal delay={0.1} className="mt-10 flex flex-wrap justify-center gap-3">
					{liveLinks.map((link) => (
						<Link key={link.label} to={link.to} params={{ service: KAAL_GYAN_SLUG }} className="inline-flex min-h-12 items-center rounded-full bg-[#1d1b3a] px-6 py-3 text-sm font-bold text-white no-underline transition-transform hover:-translate-y-0.5">{link.label} →</Link>
					))}
					<a href={OFFICIAL_SITE} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center rounded-full border-2 border-[#1d1b3a] px-6 py-3 text-sm font-bold no-underline">Official Kaal Gyan site ↗</a>
				</Reveal>
				<p className="mx-auto mt-12 max-w-2xl text-xs leading-6 text-[#1d1b3a]/75">Kaal Gyan is intuitive and spiritual guidance, not a medical, legal or financial service. This presentation describes the offering in its own organisation’s words and the platform’s features as they exist today.</p>
				<a href="#top" className="mt-6 inline-flex text-sm font-bold underline underline-offset-4">Back to the start ↑</a>
			</div>
		</section>
	)
}
