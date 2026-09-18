import { Link } from "@tanstack/react-router"

const heroStats = [
	{ value: "0%", label: "commission — keep every rupee of every booking" },
	{ value: "₹0", label: "monthly fee for the core platform" },
	{ value: "24/7", label: "discovery and booking from your public profile" },
] as const

const marqueeWords = [
	"Discover",
	"Get found",
	"Transparent pricing",
	"No commission",
	"No hidden fees",
	"Asynchronous booking",
	"Full control",
	"SEO profile",
	"Own your client list",
	"Keep what you earn",
	"Provider-first",
] as const

const discoveryFeatures = [
	{
		title: "A profile clients actually find",
		body: "Your public page is built to rank in search and to convert the people who land on it. Photo, bio, experience, specializations, credentials, testimonials, and social links — presented cleanly.",
		detail: "One shareable link at your own username. Put it on your website, your cards, your socials.",
	},
	{
		title: "Reach clients who are already looking",
		body: "Clients come to the directory actively searching for care by city, state, and experience — not scrolling past a paid ad.",
		detail: "When someone searches for what you offer in your area, the profile that answers gets the request.",
	},
	{
		title: "Content that builds trust before you meet",
		body: "Publish articles and practice insights from the same workspace, and share them straight from your public profile.",
		detail: "A client who has read your approach arrives already convinced, already comfortable.",
	},
] as const

const transparencyFeatures = [
	{
		title: "Real availability, shown honestly",
		body: "Clients see the slots your calendar actually allows. No bait, no back-and-forth guessing when you are free.",
		detail: "Set recurring weekly hours once, override any single date when life happens.",
	},
	{
		title: "Your pricing, in the open",
		body: "Offerings carry clear price, currency, and duration before anyone books. What a client sees is what a client gets.",
		detail: "Location-specific details where you need them, so no one is surprised at the door.",
	},
	{
		title: "Your terms, your rules",
		body: "You decide the schedule, the offerings, the policies. Every decision is yours to make from one workspace.",
		detail: "Cancel, reject, confirm, or reschedule — with impact alerts when a change affects a booking.",
	},
] as const

const savingsMath = [
	["50 bookings / month", "₹1,000 each", "vs 25% commission", "₹12,500/yr you keep"],
	["20 bookings / month", "₹1,000 each", "vs 20% + fee", "₹4,800/yr you keep"],
	["10 bookings / month", "₹1,500 each", "vs 30% commission", "₹5,400/yr you keep"],
] as const

const noFeePoints = [
	{
		title: "Zero commission on bookings",
		body: "Other platforms take 20–30% of every appointment. We take nothing. Every booking is 100% yours.",
	},
	{
		title: "No monthly platform fee",
		body: "No subscription to run your practice. The core experience is free; your money stays your money.",
	},
	{
		title: "Your client list is yours",
		body: "Your client profiles and records belong to you, not to a platform holding your practice hostage.",
	},
	{
		title: "Pay only if you want more",
		body: "Optional premium features may come later. Core value is free forever — adoption never costs you revenue.",
	},
] as const

const bookingFlow = [
	["A client finds you", "Through the directory or your username link — searched for by the very thing you offer."],
	["They see the real times", "Your genuine availability, your genuine pricing, displayed up front."],
	["They request a slot", "Choosing your offering, your location, and a time your calendar actually allows."],
	["You decide, they become a client", "Confirm in one tap. The client profile links itself. No copy-paste."],
] as const

const onboardingSteps = [
	["01", "Apply", "Six guided steps: profile, background, location, availability, services, credentials. Your draft saves as you go."],
	["02", "Get reviewed", "Profiles are reviewed before they appear publicly, so the directory stays worth trusting."],
	["03", "Go live", "Your public profile, booking link, and provider workspace switch on together — free."],
] as const

export function ProviderValuePage() {
	return (
		<main className="min-h-screen overflow-hidden bg-[#f5f7ef] text-[#193b35] dark:bg-[#10231d] dark:text-[#eef3e8]">
			<div className="mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-8">
				<section id="top" className="grid gap-8 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-16">
					<div>
						<p className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#d9e879] px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-[#193b35]">
							Built for providers
						</p>
						<h1 className="max-w-4xl font-[Georgia,serif] text-6xl leading-[0.92] tracking-[-0.045em] sm:text-8xl">
							Keep <em className="text-[#2f8068]">100%</em> of what you earn.
						</h1>
						<p className="mt-7 max-w-2xl text-lg leading-8 text-[#4f6d63] dark:text-[#b9d0c5] sm:text-xl">
							Get discovered by clients already looking for your care, run an honest, transparent practice, and never hand a commission to a middleman. No spreadsheets. No missed messages. No surprise deductions.
						</p>
						<div className="mt-8 flex flex-wrap gap-3">
							<Link
								to="/$service/onboarding"
								params={{ service: "osteopathy" }}
								className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#193b35] px-6 py-3 text-sm font-bold text-white no-underline transition-transform hover:-translate-y-0.5 dark:bg-[#d9e879] dark:text-[#193b35]"
							>
								Onboard for free
							</Link>
							<a
								href="#discover"
								className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#193b35]/20 px-6 py-3 text-sm font-bold text-[#193b35] no-underline transition-colors hover:bg-white dark:border-white/20 dark:text-[#eef3e8] dark:hover:bg-white/10"
							>
								How it works
							</a>
							<a
								href="#pricing"
								className="inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3 text-sm font-bold text-[#2f8068] underline decoration-2 underline-offset-4 dark:text-[#8dd2ba]"
							>
								See the savings ↓
							</a>
						</div>
					</div>
					<div className="relative grid min-h-88 place-items-center overflow-hidden rounded-[2rem] bg-[#193b35] p-6 shadow-[18px_18px_0_#d9e879] dark:bg-[#245e50] sm:min-h-112">
						<div className="absolute -right-16 -top-16 size-64 rounded-full bg-[#d9e879]/20 dark:bg-[#d9e879]/10" aria-hidden="true" />
						<div className="absolute -bottom-20 -left-16 size-72 rounded-full bg-[#8dd2ba]/25 dark:bg-[#8dd2ba]/15" aria-hidden="true" />
						<div className="relative w-full max-w-sm">
							<p className="text-xs font-black uppercase tracking-[0.18em] text-[#d9e879]">The platform math</p>
							<ul className="mt-5 space-y-3">
								{[
									["Commission on bookings", "0%"],
									["Monthly platform fee", "₹0"],
									["Clients you keep", "100%"],
									["Your profile link", "Yours"],
								].map(([label, value]) => (
									<li key={label} className="flex items-center justify-between rounded-2xl bg-[#f5f7ef] px-5 py-4 text-[#193b35]">
										<span className="text-sm font-semibold">{label}</span>
										<span className="font-[Georgia,serif] text-2xl leading-none text-[#2f8068]">{value}</span>
									</li>
								))}
							</ul>
						</div>
						<div className="absolute bottom-8 left-8 max-w-60 rounded-2xl bg-[#d9e879] p-4 text-sm font-semibold leading-6 text-[#193b35] shadow-xl">
							No fees. No commission. Just your practice, yours.
						</div>
					</div>
				</section>

				<section aria-label="Provider highlights" className="grid gap-3 border-y border-[#193b35]/15 py-6 dark:border-white/15 sm:grid-cols-3">
					{heroStats.map((stat) => (
						<div key={stat.label} className="flex items-baseline gap-3">
							<span className="font-[Georgia,serif] text-5xl leading-none text-[#2f8068] dark:text-[#8dd2ba]">{stat.value}</span>
							<span className="text-sm font-semibold leading-6 text-[#4f6d63] dark:text-[#b9d0c5]">{stat.label}</span>
						</div>
					))}
				</section>

				<div aria-hidden="true" className="mt-6 flex flex-wrap gap-2 text-xs font-black uppercase tracking-[0.14em]">
					{marqueeWords.map((word, index) => (
						<span
							key={word}
							className={`rounded-full px-4 py-2 text-[#193b35] ${index % 3 === 0 ? "bg-[#d9e879]" : index % 3 === 1 ? "bg-[#8dd2ba]" : "bg-[#b9d0c5]"}`}
						>
							{word}
						</span>
					))}
				</div>

				<section id="discover" className="scroll-mt-6 py-16 sm:py-24">
					<div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
						<div>
							<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">01 / Discoverability</p>
							<h2 className="mt-4 max-w-2xl font-[Georgia,serif] text-5xl leading-none sm:text-6xl">
								Get found by clients already looking for you.
							</h2>
						</div>
						<p className="max-w-sm text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">
							Not a directory listing you pay to sit in — a public presence that brings new patients to you.
						</p>
					</div>
					<div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{discoveryFeatures.map((feature, index) => (
							<article
								key={feature.title}
								className="flex min-h-64 flex-col rounded-[1.5rem] border border-[#193b35]/20 bg-white p-6 transition-shadow hover:shadow-[8px_8px_0_#d9e879] dark:border-white/15 dark:bg-[#193b35]"
							>
								<div className="flex items-center justify-between">
									<p className="text-sm font-black text-[#2f8068] dark:text-[#8dd2ba]">0{index + 1}</p>
									<span className="rounded-full bg-[#d9e879] px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#193b35]">
										Live
									</span>
								</div>
								<h3 className="mt-6 font-[Georgia,serif] text-2xl leading-tight">{feature.title}</h3>
								<p className="mt-3 text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">{feature.body}</p>
								<p className="mt-auto pt-4 text-sm leading-6 text-[#4f6d63]/80 dark:text-[#b9d0c5]/80">{feature.detail}</p>
							</article>
						))}
					</div>
				</section>

				<section className="grid gap-6 rounded-[2rem] bg-[#193b35] p-6 text-[#f5f7ef] sm:gap-8 sm:p-9 lg:grid-cols-[0.75fr_1.25fr] lg:p-11">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#d9e879]">02 / Transparency</p>
						<h2 className="mt-4 max-w-md font-[Georgia,serif] text-5xl leading-[0.95] sm:text-6xl">
							Honest hours. Clear prices. No surprises.
						</h2>
						<p className="mt-6 max-w-md text-sm leading-7 text-[#b9d0c5]">
							What a client sees is exactly what a client gets — and it is all under your control.
						</p>
					</div>
					<ol className="grid gap-4 sm:grid-cols-2">
						{transparencyFeatures.map((feature, index) => (
							<li key={feature.title} className="border-t-4 border-[#8dd2ba] pt-4">
								<p className="text-sm font-black text-[#d9e879]">0{index + 1}</p>
								<h3 className="mt-5 text-lg font-black">{feature.title}</h3>
								<p className="mt-2 text-sm leading-7 text-[#b9d0c5]">{feature.body}</p>
								<p className="mt-3 text-sm leading-6 text-[#b9d0c5]/75">{feature.detail}</p>
							</li>
						))}
					</ol>
				</section>

				<section id="pricing" className="grid gap-8 rounded-[2rem] bg-[#d9e879] p-7 text-[#193b35] sm:p-12 lg:grid-cols-[1fr_1fr] lg:items-center lg:p-16">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#193b35]/70">03 / No fee architecture</p>
						<h2 className="mt-4 max-w-lg font-[Georgia,serif] text-5xl leading-none sm:text-6xl">
							The math that puts money back in your pocket.
						</h2>
						<p className="mt-6 max-w-lg text-base leading-8 text-[#193b35]/80">
							Cut a typical 20–30% commission and a platform subscription, and the savings add up fast.
						</p>
					</div>
					<div className="space-y-3">
						{savingsMath.map(([volume, rate, competitor, saving]) => (
							<div key={volume} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#193b35]/15 pb-3">
								<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
									<span className="text-lg font-black">{volume}</span>
									<span className="text-sm font-semibold text-[#193b35]/70">at {rate},</span>
									<span className="text-sm font-semibold text-[#193b35]/70">instead of {competitor}</span>
								</div>
								<span className="text-lg font-black text-[#2f8068]">{saving}</span>
							</div>
						))}
					</div>
				</section>

				<section className="py-16 sm:py-24">
					<div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
						<div>
							<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">04 / What free includes</p>
							<h2 className="mt-4 max-w-2xl font-[Georgia,serif] text-5xl leading-none sm:text-6xl">
								Your whole practice, at no fee.
							</h2>
						</div>
						<p className="max-w-sm text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">
							Everything you need to run the day-to-day is included. This is not a teaser with a paywall.
						</p>
					</div>
					<div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
						{noFeePoints.map((point) => (
							<article key={point.title} className="flex min-h-44 flex-col rounded-[1.5rem] bg-[#b9d0c5] p-6 text-[#193b35] lg:min-h-52">
								<h3 className="text-lg font-black leading-tight">{point.title}</h3>
								<p className="mt-3 text-sm leading-6 text-[#193b35]/75">{point.body}</p>
							</article>
						))}
					</div>
				</section>

				<section className="grid gap-8 border-t border-[#193b35]/15 py-16 dark:border-white/15 sm:py-24 lg:grid-cols-[0.7fr_1.3fr]">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">05 / How it comes together</p>
						<h2 className="mt-4 max-w-md font-[Georgia,serif] text-4xl leading-tight sm:text-5xl">
							From stranger to client, honestly.
						</h2>
					</div>
					<div className="grid gap-5 sm:grid-cols-2">
						{bookingFlow.map(([title, body], index) => (
							<article key={title} className="border-t-4 border-[#8dd2ba] pt-4 dark:border-[#6f9e90]">
								<p className="text-sm font-black text-[#2f8068]">0{index + 1}</p>
								<h3 className="mt-7 text-lg font-black">{title}</h3>
								<p className="mt-2 text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">{body}</p>
							</article>
						))}
					</div>
				</section>

				<section className="grid gap-8 rounded-[2rem] bg-[#2f8068] p-7 text-[#f5f7ef] sm:p-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:p-16">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#d9e879]">Your move</p>
						<h2 className="mt-4 max-w-lg font-[Georgia,serif] text-5xl leading-none sm:text-6xl">
							Claim your profile. Keep your earnings.
						</h2>
						<p className="mt-6 max-w-lg text-base leading-8 text-[#f5f7ef]/85">
							Onboarding takes one sitting, saves your draft as you go, and ends with a free public profile that is ready for its first booking — at 100% commission to you.
						</p>
					</div>
					<div className="flex flex-col gap-3">
						<Link
							to="/$service/onboarding"
							params={{ service: "osteopathy" }}
							className="inline-flex min-h-14 items-center justify-center rounded-full bg-[#193b35] px-8 py-4 text-base font-black text-white no-underline transition-transform hover:-translate-y-0.5"
						>
							Onboard for free →
						</Link>
						<Link
							to="/"
							className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#f5f7ef]/40 px-6 py-3 text-sm font-bold text-[#f5f7ef] no-underline transition-colors hover:bg-white/10"
						>
							Browse the directory first
						</Link>
						<Link
							to="/brand"
							className="inline-flex min-h-11 items-center justify-center text-sm font-bold text-[#d9e879] underline decoration-2 underline-offset-4"
						>
							See everything the platform does
						</Link>
					</div>
				</section>
			</div>
		</main>
	)
}
