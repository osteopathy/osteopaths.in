import { Link } from "@tanstack/react-router"

const heroStats = [
	{ value: "1", label: "workspace for your whole practice" },
	{ value: "0", label: "spreadsheets, DMs, or paper diaries" },
	{ value: "24/7", label: "bookings from your public profile" },
] as const

const marqueeWords = [
	"Clients",
	"Appointments",
	"Online booking",
	"Offerings",
	"Availability",
	"Booking policies",
	"Locations",
	"Public profile",
	"Inbox",
	"Community",
	"Events",
	"Articles",
	"Analytics",
] as const

const liveFeatures = [
	{
		title: "Client directory",
		body: "Every person you treat in one searchable list. Add, edit, archive, restore, and keep private notes only you can read.",
		detail: "Search by name or phone, filter by active, archived, or blocked, and open a full client profile in a tap.",
	},
	{
		title: "Appointments",
		body: "Requested, pending, accepted, confirmed, completed, cancelled — the whole lifecycle, with one-tap decisions.",
		detail: "Filter by date range and status. Confirm, reject, complete, mark a no-show, or cancel without leaving the list.",
	},
	{
		title: "Online booking",
		body: "Your public profile takes booking requests while you are with a client, asleep, or on holiday.",
		detail: "Clients pick an offering, a practice location, and a real open slot from your live availability. Phone verification and a WhatsApp handoff are optional.",
	},
	{
		title: "Offerings",
		body: "Define exactly what you provide. Name, duration, price, currency, description, ordering.",
		detail: "Enable different offerings at different locations, with location-specific details where you need them.",
	},
	{
		title: "Availability",
		body: "Set your recurring weekly hours once, then override any individual date when life happens.",
		detail: "Simple mode for shared hours across the week, detailed mode for location-specific windows per weekday.",
	},
	{
		title: "Booking policies",
		body: "Set the rules around your calendar so online booking fits the way your practice actually works.",
		detail: "Minimum notice before an appointment, how far ahead clients can book, and a cap on bookings per day. Turn on phone verification to confirm who is asking.",
	},
	{
		title: "Practice locations",
		body: "One clinic or five. Set a primary address, add more, and deactivate the ones you have outgrown.",
		detail: "Appointments keep a snapshot of the location and offering, so your history stays honest as your practice changes.",
	},
	{
		title: "Public profile",
		body: "A clean, fast, shareable page at your own username — the link you put everywhere.",
		detail: "Photo, bio, experience, specializations, credentials, testimonials, social links, and rich social previews.",
	},
	{
		title: "Provider inbox",
		body: "One-to-one conversations with fellow service providers, delivered in real time.",
		detail: "Full conversation history, unread counts, and a direct hop to anyone's public profile.",
	},
	{
		title: "Community chat group",
		body: "Every Service has its own group chat for the providers in it.",
		detail: "Approved providers are added automatically and can leave and rejoin. Administrators can mute or remove members and take down messages.",
	},
	{
		title: "Events",
		body: "Workshops, seminars, and virtual sessions your community can actually find.",
		detail: "Title, description, date, time, and format — created and edited from the same workspace.",
	},
	{
		title: "Articles",
		body: "Write and publish practice insights for patients without leaving your workspace.",
		detail: "Create drafts, edit published pieces, and share articles from your public profile.",
	},
	{
		title: "Analytics",
		body: "See how your practice is moving, from booking volume to completed appointments.",
		detail: "Choose a date range, review key metrics, and scan weekly booking trends in one report.",
	},
] as const

const roadmap = [
	{
		phase: "In progress",
		title: "Notifications",
		body: "A single feed for every booking request, cancellation, reschedule, and availability conflict, so nothing quietly slips past you.",
		bullets: [
			"One inbox for appointment and practice alerts",
			"Read and unread state that survives across devices",
			"Delivery by WhatsApp, SMS, and email, with per-channel controls",
		],
		accent: "bg-[#d9e879]",
	},
	{
		phase: "Next up",
		title: "Approvals and payments",
		body: "More control over which bookings you accept, and a way to be paid without leaving the platform.",
		bullets: [
			"Review every request, or only first visits",
			"Collect payment online through the platform",
			"Refund rules for cancellations and no-shows",
		],
		accent: "bg-[#8dd2ba]",
	},
	{
		phase: "Exploring",
		title: "A calmer practice",
		body: "The next layer of tools for keeping relationships warm and your diary full without adding more admin.",
		bullets: [
			"Shared locations, where several providers practise from one place",
			"Event registration with attendance and certificates",
			"Waitlists for popular appointment slots",
			"Recurring appointments for ongoing care",
			"Client follow-ups and return-visit prompts",
		],
		accent: "bg-[#b9d0c5]",
	},
] as const

const bookingFlow = [
	["A client finds you", "Through the directory or your username link, filtered by country, state, and city."],
	["They request a slot", "Choosing your offering, your location, and a time your availability actually allows."],
	["It is confirmed", "Bookings are approved automatically today. You can still confirm, reject, complete, or cancel from the appointments list, and impact alerts warn you when a change affects a booking."],
	["They are on file", "The client record is created when they ask, and matched to an earlier record if they have booked with you before."],
] as const

const onboardingSteps = [
	["01", "Apply", "Six guided steps: profile, background, location, availability, services, credentials. Your draft saves as you go."],
	["02", "Get reviewed", "Profiles are reviewed before they appear publicly, so the directory stays worth trusting."],
	["03", "Go live", "Your public profile, booking link, and provider workspace switch on together."],
] as const

export function PlatformAboutPage() {
	return (
		<main className="min-h-screen overflow-hidden bg-[#f5f7ef] text-[#193b35] dark:bg-[#10231d] dark:text-[#eef3e8]">
			<div className="mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-8">
				<section id="top" className="grid gap-8 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-16">
					<div>
						<p className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#d9e879] px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-[#193b35]">
							Built for service providers
						</p>
						<h1 className="max-w-4xl font-[Georgia,serif] text-6xl leading-[0.92] tracking-[-0.045em] sm:text-8xl">
							Your whole practice. <em className="text-[#2f8068]">One</em> beautiful workspace.
						</h1>
						<p className="mt-7 max-w-2xl text-lg leading-8 text-[#4f6d63] dark:text-[#b9d0c5] sm:text-xl">
							Clients, appointments, offerings, availability, locations, and a public profile that takes bookings while you sleep. No spreadsheets. No missed messages. No more guessing who is coming in on Thursday.
						</p>
						<div className="mt-8 flex flex-wrap gap-3">
							<Link
								to="/"
								className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#193b35] px-6 py-3 text-sm font-bold text-white no-underline transition-transform hover:-translate-y-0.5 dark:bg-[#d9e879] dark:text-[#193b35]"
							>
								Onboard as a provider
							</Link>
							<a
								href="#features"
								className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#193b35]/20 px-6 py-3 text-sm font-bold text-[#193b35] no-underline transition-colors hover:bg-white dark:border-white/20 dark:text-[#eef3e8] dark:hover:bg-white/10"
							>
								See what is live
							</a>
							<a
								href="#roadmap"
								className="inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3 text-sm font-bold text-[#2f8068] underline decoration-2 underline-offset-4 dark:text-[#8dd2ba]"
							>
								Read the roadmap ↓
							</a>
						</div>
					</div>
					<div className="relative min-h-88 overflow-hidden rounded-[2rem] bg-[#2f8068] p-4 shadow-[18px_18px_0_#d9e879] dark:bg-[#245e50] sm:min-h-112">
						<img
							src="/Woman%20holding%20man's%20arm.jpg"
							alt="An osteopath assessing a person's shoulder"
							className="h-full min-h-80 w-full rounded-[1.4rem] object-cover dark:opacity-90"
						/>
						<div className="absolute bottom-8 left-8 max-w-60 rounded-2xl bg-[#193b35] p-4 text-sm font-semibold leading-6 text-white shadow-xl">
							Spend your day on hands, not admin.
						</div>
					</div>
				</section>

				<section aria-label="Platform highlights" className="grid gap-3 border-y border-[#193b35]/15 py-6 dark:border-white/15 sm:grid-cols-3">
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

				<section id="features" className="scroll-mt-6 py-16 sm:py-24">
					<div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
						<div>
							<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">01 / Live today</p>
							<h2 className="mt-4 max-w-2xl font-[Georgia,serif] text-5xl leading-none sm:text-6xl">
								Thirteen things you stop worrying about.
							</h2>
						</div>
						<p className="max-w-sm text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">
							Every feature below is shipped and working in the provider workspace right now — not a mockup, not a maybe.
						</p>
					</div>
					<div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{liveFeatures.map((feature, index) => (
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
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#d9e879]">02 / How a booking flows</p>
						<h2 className="mt-4 max-w-md font-[Georgia,serif] text-5xl leading-[0.95] sm:text-6xl">
							Request in. Client on file.
						</h2>
						<p className="mt-6 max-w-md text-sm leading-7 text-[#b9d0c5]">
							The whole path from stranger to returning client, without a single copy-paste.
						</p>
					</div>
					<ol className="grid gap-4 sm:grid-cols-2">
						{bookingFlow.map(([title, body], index) => (
							<li key={title} className="border-t-4 border-[#8dd2ba] pt-4">
								<p className="text-sm font-black text-[#d9e879]">0{index + 1}</p>
								<h3 className="mt-5 text-lg font-black">{title}</h3>
								<p className="mt-2 text-sm leading-7 text-[#b9d0c5]">{body}</p>
							</li>
						))}
					</ol>
				</section>

				<section id="roadmap" className="scroll-mt-6 py-16 sm:py-24">
					<div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
						<div>
							<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">03 / Roadmap</p>
							<h2 className="mt-4 max-w-2xl font-[Georgia,serif] text-5xl leading-none sm:text-6xl">
								What we are building next.
							</h2>
						</div>
						<p className="max-w-sm text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">
							Stated plainly, because you deserve to know what is here and what is coming before you commit your practice to it.
						</p>
					</div>
					<div className="mt-10 grid gap-4 lg:grid-cols-3">
						{roadmap.map((item) => (
							<article key={item.title} className={`flex flex-col rounded-[1.5rem] p-7 text-[#193b35] ${item.accent}`}>
								<span className="inline-flex w-fit rounded-full bg-[#193b35] px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#f5f7ef]">
									{item.phase}
								</span>
								<h3 className="mt-6 font-[Georgia,serif] text-3xl leading-tight">{item.title}</h3>
								<p className="mt-3 text-sm leading-7 text-[#193b35]/80">{item.body}</p>
								<ul className="mt-5 space-y-2 border-t border-[#193b35]/25 pt-5 text-sm font-semibold leading-6">
									{item.bullets.map((bullet) => (
										<li key={bullet} className="flex gap-2">
											<span aria-hidden="true">→</span>
											<span>{bullet}</span>
										</li>
									))}
								</ul>
							</article>
						))}
					</div>
					<p className="mt-6 max-w-3xl text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">
						Roadmap items are plans, not promises with dates attached. <strong className="text-[#193b35] dark:text-white">Notifications</strong> and <strong className="text-[#193b35] dark:text-white">Approvals and payments</strong> are the two we are actively working toward — early access goes to practitioners already onboard.
					</p>
				</section>

				<section className="grid gap-8 border-t border-[#193b35]/15 py-16 dark:border-white/15 sm:py-24 lg:grid-cols-[0.7fr_1.3fr]">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">04 / Getting started</p>
						<h2 className="mt-4 max-w-md font-[Georgia,serif] text-4xl leading-tight sm:text-5xl">
							Three steps to a live practice.
						</h2>
					</div>
					<div className="grid gap-5 sm:grid-cols-3">
						{onboardingSteps.map(([number, title, body]) => (
							<article key={title} className="border-t-4 border-[#8dd2ba] pt-4 dark:border-[#6f9e90]">
								<p className="text-sm font-black text-[#2f8068]">{number}</p>
								<h3 className="mt-7 text-lg font-black">{title}</h3>
								<p className="mt-2 text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">{body}</p>
							</article>
						))}
					</div>
				</section>

				<section className="grid gap-8 rounded-[2rem] bg-[#d9e879] p-7 text-[#193b35] sm:p-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:p-16">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#193b35]/70">Your move</p>
						<h2 className="mt-4 max-w-lg font-[Georgia,serif] text-5xl leading-none sm:text-6xl">
							Claim your username. Open your calendar.
						</h2>
						<p className="mt-6 max-w-lg text-base leading-8 text-[#193b35]/80">
							Onboarding takes one sitting, saves your draft as you go, and ends with a public profile that is ready to take its first booking.
						</p>
					</div>
					<div className="flex flex-col gap-3">
						<Link
							to="/"
							className="inline-flex min-h-14 items-center justify-center rounded-full bg-[#193b35] px-8 py-4 text-base font-black text-white no-underline transition-transform hover:-translate-y-0.5"
						>
							Onboard as a provider →
						</Link>
						<Link
							to="/"
							className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#193b35]/40 px-6 py-3 text-sm font-bold text-[#193b35] no-underline transition-colors hover:bg-white/60"
						>
							Browse the directory first
						</Link>
					</div>
				</section>
			</div>
		</main>
	)
}
