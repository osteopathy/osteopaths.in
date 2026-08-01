import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/osteopathy/about')({
	component: OsteopathyAboutPage,
})

const supportAreas = [
	'Back, neck, and joint discomfort',
	'Movement stiffness and postural strain',
	'Recovery support after daily overuse',
	'General mobility and function goals',
] as const

const prepChecklist = [
	'A short timeline of your symptoms',
	'Any recent scans, reports, or referrals',
	'Questions you want to ask in the session',
	'Comfortable clothing for movement checks',
] as const

const faqs = [
	{
		question: 'Is osteopathy the same as emergency medical care?',
		answer:
			'No. Osteopathy is not emergency care. For severe or sudden symptoms, seek urgent or emergency medical help first.',
	},
	{
		question: 'Will treatment always involve hands-on techniques?',
		answer:
			'Not always. Your plan may include advice, movement strategies, and self-management options based on your needs and consent.',
	},
	{
		question: 'How many sessions might I need?',
		answer:
			'This varies by condition, goals, and response to care. Your practitioner should explain expected progress and review plans regularly.',
	},
] as const


function OsteopathyAboutPage() {
	return (
		<main className="bg-[#f4f1e9] px-4 py-12 text-[#183329] dark:bg-[#10231d] dark:text-[#eef3e8]">
			<section className="page-wrap relative overflow-hidden rounded-[2rem] border border-[#234a3b]/15 bg-[#dce4d2] p-6 shadow-[0_26px_70px_rgba(24,53,43,0.1)] sm:p-10 dark:border-white/15 dark:bg-[#18352b]">
				<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(75%_80%_at_100%_0%,rgba(223,183,157,0.22),transparent_58%)]" />
				<div className="relative">
					<p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3f6958] dark:text-[#a8c4a7]">About osteopathy</p>
					<h1 className="mt-4 max-w-3xl font-['Avenir_Next','Gill_Sans',sans-serif] text-4xl font-semibold tracking-tight sm:text-5xl">
						What osteopathy is and how it can support your care.
					</h1>
					<p className="mt-4 max-w-3xl text-sm leading-7 text-[#426256] sm:text-base dark:text-[#c2d3c3]">
						Osteopathy is a hands-on approach focused on movement, function, and the relationship between different parts of the body. This guide gives you a practical overview so you can choose care with confidence.
					</p>

					<ul className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
						<li className="rounded-xl bg-white/45 px-4 py-3 dark:bg-[#143126]/55">Whole-person assessment</li>
						<li className="rounded-xl bg-white/45 px-4 py-3 dark:bg-[#143126]/55">Consent-led examination</li>
						<li className="rounded-xl bg-white/45 px-4 py-3 dark:bg-[#143126]/55">Shared treatment planning</li>
					</ul>
				</div>
			</section>

			<section className="page-wrap mt-10 grid gap-8 sm:grid-cols-2">
				<article className="rounded-2xl border border-border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(24,53,43,0.08)] dark:border-white/10 dark:bg-slate-950/80">
					<h2 className="text-xl font-semibold text-foreground">What to expect in a first visit</h2>
					<ol className="mt-3 space-y-3 text-sm leading-7 text-muted-foreground">
						<li><strong>1. Conversation:</strong> You discuss symptoms, health history, and goals.</li>
						<li><strong>2. Assessment:</strong> Movement and relevant areas are examined with your consent.</li>
						<li><strong>3. Plan:</strong> You review options, expected benefits, and follow-up steps.</li>
					</ol>
				</article>

				<article className="rounded-2xl border border-border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(24,53,43,0.08)] dark:border-white/10 dark:bg-slate-950/80">
					<h2 className="text-xl font-semibold text-foreground">How to choose the right practitioner</h2>
					<ul className="mt-3 space-y-2 text-sm leading-7 text-muted-foreground">
						<li>Check credentials and years of practical experience.</li>
						<li>Review clinic location and appointment options.</li>
						<li>Read profile details to understand treatment focus areas.</li>
						<li>Use an intro call or message to confirm fit and communication style.</li>
					</ul>
				</article>
			</section>

			<section className="page-wrap mt-10 grid gap-8 lg:grid-cols-2">
				<article className="rounded-2xl border border-[#234a3b]/15 bg-[#f9f8f3] p-6 dark:border-white/15 dark:bg-[#17352a]">
					<h2 className="text-xl font-semibold text-foreground">What osteopathy may support</h2>
					<ul className="mt-3 space-y-2 text-sm leading-7 text-muted-foreground">
						{supportAreas.map((item) => (
							<li key={item} className="flex items-start gap-2">
								<span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#1f503e] dark:bg-[#a7c2a8]" />
								<span>{item}</span>
							</li>
						))}
					</ul>
				</article>

				<article className="rounded-2xl border border-[#234a3b]/15 bg-[#f9f8f3] p-6 dark:border-white/15 dark:bg-[#17352a]">
					<h2 className="text-xl font-semibold text-foreground">How to prepare before your appointment</h2>
					<ul className="mt-3 space-y-2 text-sm leading-7 text-muted-foreground">
						{prepChecklist.map((item) => (
							<li key={item} className="flex items-start gap-2">
								<span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#1f503e] dark:bg-[#a7c2a8]" />
								<span>{item}</span>
							</li>
						))}
					</ul>
				</article>
			</section>

			<section className="page-wrap mt-10">
				<div className="rounded-2xl border border-[#244a3b]/20 bg-[#1c4a39] p-6 text-white sm:p-8">
					<h2 className="text-xl font-semibold">Safety note</h2>
					<p className="mt-3 max-w-3xl text-sm leading-7 text-[#d1e1d4] sm:text-base">
						Directory content is general information and not a diagnosis. If you have severe, sudden, or worsening symptoms, seek urgent or emergency medical care first.
					</p>
				</div>
			</section>

			<section className="page-wrap mt-10">
				<div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-slate-950/80 sm:p-8">
					<h2 className="text-xl font-semibold text-foreground">Frequently asked questions</h2>
					<div className="mt-4 space-y-4">
						{faqs.map((item) => (
							<article key={item.question} className="rounded-xl border border-border/70 bg-[#f9f8f3] p-4 dark:border-white/10 dark:bg-[#17352a]">
								<h3 className="text-sm font-semibold text-foreground sm:text-base">{item.question}</h3>
								<p className="mt-2 text-sm leading-7 text-muted-foreground">{item.answer}</p>
							</article>
						))}
					</div>
				</div>
			</section>

			<section className="page-wrap mt-10">
				<div className="rounded-2xl border border-border bg-[#dce4d2] p-6 text-[#183329] dark:border-white/10 dark:bg-[#17352b] dark:text-[#eef3e8]">
					<p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#3f6958] dark:text-[#a8c4a7]">Next step</p>
					<p className="mt-4 max-w-3xl text-base leading-7 text-[#426256] dark:text-[#c2d3c3]">
						When you are ready, return to the directory to compare profiles and connect with the osteopath who best fits your needs.
					</p>
					<div className="mt-6 flex flex-wrap gap-3">
						<Link
							to="/"
							className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#1f503e] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173f31]"
						>
							Return to directory
						</Link>
						<a
							href="/#directory"
							className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#2d5847]/25 px-5 py-3 text-sm font-semibold text-[#1f503e] no-underline transition hover:bg-white/60 dark:border-white/20 dark:text-[#dbe9db] dark:hover:bg-white/10"
						>
							Jump to search filters
						</a>
					</div>
				</div>
			</section>
		</main>
	)
}
