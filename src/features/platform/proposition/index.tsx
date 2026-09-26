const CONTACT_NAME = "Sukhpreet Singh"
const CONTACT_EMAIL = "sukhpreetben10@gmail.com"

const sellingPoints = [
	{
		title: "Be found",
		how: "Every provider gets a public profile at their own link, with photo, background, credentials and testimonials. A single directory lets clients search across every kind of care, and narrow by country, state and city.",
	},
	{
		title: "Book against real availability",
		how: "Providers set weekly hours once and override any date. Each schedule window belongs to a practice location, and every offering carries its price and duration, so a client only ever sees a time the provider can keep. Where a provider practises from several places, the client chooses the location first and sees the times for that place.",
	},
	{
		title: "Confirm who is booking",
		how: "A provider can require a one-time phone verification before a booking request is accepted. It cuts down on false requests without asking clients to create an account.",
	},
	{
		title: "Run the practice in one place",
		how: "Appointments, client records, articles, testimonials and events sit in one workspace. A booking request creates the client record, and a returning client is matched by phone number, so nothing is copied across by hand.",
	},
	{
		title: "Grow beyond one profession",
		how: "Osteopathy is one Service among several. An administrator can create a new Service, set what its applicants must provide, and choose whether applications are reviewed by hand or accepted automatically. No new build is needed.",
	},
	{
		title: "Keep peers connected",
		how: "Each Service has its own community chat group. Approved providers are added automatically, can leave and rejoin, and administrators can mute or remove members and take down messages.",
	},
] as const

const shifts = [
	["Finding a practitioner", "Word of mouth and social posts", "A searchable directory and a personal link"],
	["Booking", "Phone calls and chat, back and forth", "A request against published availability"],
	["Client records", "Notebooks and spreadsheets", "A record created from the booking itself"],
	["Trust", "Claimed by the practitioner", "Profiles reviewed before they appear publicly"],
	["Adding a new profession", "A separate product to build", "A new Service configured by an administrator"],
] as const

const clientJourney = ["Search the directory", "Read a profile", "Choose place and time", "Verify phone if required", "Booking confirmed"] as const
const providerJourney = ["Apply in six steps", "Application reviewed", "Profile goes live", "Manage bookings", "Publish and connect"] as const
const adminJourney = ["Create a Service", "Set applicant fields", "Review applications", "Watch activity", "Retire when needed"] as const

const services = ["Osteopathy", "Physiotherapy", "Naturopathy", "Craniosacral therapy", "Acupuncture and gua sha"] as const

// The areas listed on the platform's /brand page, in its order.
const providerAreas = [
	"Client directory",
	"Appointments",
	"Online booking",
	"Offerings",
	"Availability",
	"Booking policies",
	"Practice locations",
	"Public profile",
	"Inbox",
	"Community chat group",
	"Events",
	"Articles",
	"Analytics",
] as const

const covered = [
	{
		who: "For clients",
		items: [
			"One directory across every profession, filtered by country, state and city",
			"Provider profiles with credentials, testimonials and articles",
			"Choosing a location, an offering and an open time",
			"Phone verification, where the provider asks for it",
		],
	},
	{
		who: "For administrators",
		items: [
			"Creating and configuring a Service",
			"Reviewing provider applications",
			"Moderating each Service's community chat group",
			"Retiring or deactivating a Service",
		],
	},
] as const

const timeline = [
	["20 July 2026", "First commit. Provider onboarding begins the next day."],
	["Late July to August", "The provider workspace, public profiles with social links, and the provider inbox."],
	["10 September", "The administrator area."],
	["18 to 19 September", "Several professions on one platform: per-Service onboarding, the shared directory and community chat groups."],
	["23 September", "Phone verification for booking and for sign-in."],
	["26 September", "Country, state and city filters on the homepage."],
] as const

const upNext = [
	"Shared locations, where several providers practise from one place and clients can book the place rather than a named person",
	"Choosing how bookings are approved, and collecting payment online",
	"Event registration with attendance and certificates",
	"Notifications by WhatsApp, SMS and email",
] as const

function Journey({ title, steps }: { title: string; steps: readonly string[] }) {
	const boxWidth = 150
	const gap = 26
	const width = steps.length * boxWidth + (steps.length - 1) * gap
	return (
		<figure className="break-inside-avoid">
			<figcaption className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">{title}</figcaption>
			<svg viewBox={`0 0 ${width} 64`} role="img" aria-label={`${title}: ${steps.join(", then ")}`} className="h-auto w-full">
				{steps.map((step, index) => {
					const x = index * (boxWidth + gap)
					return (
						<g key={step}>
							<rect x={x} y={4} width={boxWidth} height={56} rx={6} fill="none" stroke="currentColor" strokeWidth={1.2} />
							<text x={x + 10} y={22} fontSize={10} fontWeight={700} fill="currentColor" opacity={0.55}>
								{String(index + 1).padStart(2, "0")}
							</text>
							<text x={x + 10} y={42} fontSize={11.5} fill="currentColor">
								{step.length > 22 ? `${step.slice(0, step.lastIndexOf(" ", 22))}` : step}
							</text>
							{step.length > 22 ? (
								<text x={x + 10} y={54} fontSize={11.5} fill="currentColor">
									{step.slice(step.lastIndexOf(" ", 22) + 1)}
								</text>
							) : null}
							{index < steps.length - 1 ? (
								<path d={`M${x + boxWidth + 4} 32 H${x + boxWidth + gap - 4} m-5 -4 l5 4 l-5 4`} fill="none" stroke="currentColor" strokeWidth={1.2} />
							) : null}
						</g>
					)
				})}
			</svg>
		</figure>
	)
}

function PlatformDiagram() {
	const colWidth = 132
	const gap = 10
	const width = services.length * colWidth + (services.length - 1) * gap
	const center = width / 2
	return (
		<figure className="break-inside-avoid">
			<svg viewBox={`0 0 ${width} 230`} role="img" aria-label="One platform hosting several Services, each with its own providers, who each serve their own clients" className="h-auto w-full">
				<rect x={center - 90} y={4} width={180} height={34} rx={6} fill="currentColor" />
				<text x={center} y={26} textAnchor="middle" fontSize={13} fontWeight={700} fill="white">
					One platform
				</text>
				{services.map((service, index) => {
					const x = index * (colWidth + gap)
					const mid = x + colWidth / 2
					return (
						<g key={service}>
							<path d={`M${center} 38 V54 H${mid} V70`} fill="none" stroke="currentColor" strokeWidth={1.1} />
							<rect x={x} y={70} width={colWidth} height={40} rx={6} fill="none" stroke="currentColor" strokeWidth={1.4} />
							<text x={mid} y={94} textAnchor="middle" fontSize={11} fontWeight={600} fill="currentColor">
								{service.length > 20 ? service.slice(0, service.indexOf(" ", 10)) : service}
							</text>
							<path d={`M${mid} 110 V130`} fill="none" stroke="currentColor" strokeWidth={1.1} />
							<rect x={x + 10} y={130} width={colWidth - 20} height={30} rx={6} fill="none" stroke="currentColor" strokeWidth={1} strokeDasharray="4 3" />
							<text x={mid} y={149} textAnchor="middle" fontSize={10.5} fill="currentColor">
								Providers
							</text>
							<path d={`M${mid} 160 V178`} fill="none" stroke="currentColor" strokeWidth={1.1} />
							<rect x={x + 22} y={178} width={colWidth - 44} height={28} rx={6} fill="none" stroke="currentColor" strokeWidth={1} strokeDasharray="4 3" />
							<text x={mid} y={196} textAnchor="middle" fontSize={10.5} fill="currentColor">
								Clients
							</text>
						</g>
					)
				})}
			</svg>
		</figure>
	)
}

function Section({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
	return (
		<section className="mt-10 break-inside-avoid-page">
			<h2 className="flex items-baseline gap-3 border-b border-neutral-300 pb-2 text-lg font-semibold tracking-tight">
				<span className="text-sm font-medium text-neutral-400">{number}</span>
				{title}
			</h2>
			<div className="mt-4">{children}</div>
		</section>
	)
}

export function PropositionPage() {
	return (
		<main className="bg-white text-neutral-900 print:bg-white">
			<style>{`@page { size: A4; margin: 16mm 16mm 18mm; } @media print { html, body { background: #fff !important; } * { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`}</style>
			<article className="mx-auto max-w-3xl px-6 py-12 text-[15px] leading-7 print:max-w-none print:px-0 print:py-0 print:text-[10.5pt] print:leading-[1.55]">
				<div className="flex items-center justify-between print:hidden">
					<a href="/" className="text-sm text-neutral-500 underline underline-offset-4">
						Back to the site
					</a>
					<button
						type="button"
						onClick={() => window.print()}
						className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-50"
					>
						Print or save as PDF
					</button>
				</div>

				<div className="print:break-after-page">
				<header className="mt-10 border-b-2 border-neutral-900 pb-6 print:mt-0 print:pb-4">
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Proposition</p>
					<h1 className="mt-3 font-[Georgia,serif] text-4xl leading-tight tracking-tight sm:text-5xl">Carepath</h1>
					<p className="mt-3 max-w-xl text-lg leading-8 text-neutral-700">
						One place for independent practitioners to be found, booked and run their practice, and for clients to find any kind of care in the same directory.
					</p>
					<p className="mt-5 text-sm text-neutral-500 print:mt-3">
						Prepared by {CONTACT_NAME} · September 2026
					</p>
				</header>

				<dl className="mt-6 grid grid-cols-3 gap-4 border-b border-neutral-300 pb-6 print:mt-4 print:pb-4">
					<div>
						<dt className="text-xs uppercase tracking-wide text-neutral-500">In development</dt>
						<dd className="mt-1 font-[Georgia,serif] text-2xl leading-none">About ten weeks</dd>
						<dd className="mt-1 text-xs text-neutral-500">since 20 July 2026</dd>
					</div>
					<div>
						<dt className="text-xs uppercase tracking-wide text-neutral-500">Professions</dt>
						<dd className="mt-1 font-[Georgia,serif] text-2xl leading-none">{services.length} on one platform</dd>
						<dd className="mt-1 text-xs text-neutral-500">each with its own providers</dd>
					</div>
					<div>
						<dt className="text-xs uppercase tracking-wide text-neutral-500">Provider workspace</dt>
						<dd className="mt-1 font-[Georgia,serif] text-2xl leading-none">{providerAreas.length} areas</dd>
						<dd className="mt-1 text-xs text-neutral-500">listed on the platform page</dd>
					</div>
				</dl>

				<section className="mt-6 print:mt-4">
					<h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">What is covered</h2>
					<div className="mt-3 grid gap-x-8 gap-y-4 sm:grid-cols-3 print:grid-cols-3">
						<div className="break-inside-avoid">
							<h3 className="font-semibold">For providers</h3>
							<ul className="mt-1 space-y-0.5 text-sm text-neutral-700">
								{providerAreas.map((area) => (
									<li key={area}>{area}</li>
								))}
							</ul>
						</div>
						{covered.map((group) => (
							<div key={group.who} className="break-inside-avoid">
								<h3 className="font-semibold">{group.who}</h3>
								<ul className="mt-1 space-y-1.5 text-sm text-neutral-700">
									{group.items.map((item) => (
										<li key={item}>{item}</li>
									))}
								</ul>
							</div>
						))}
					</div>
					<p className="mt-3 text-sm text-neutral-500">
						The full provider feature list is on the platform&apos;s{" "}
						<a href="/brand" className="underline underline-offset-4">
							/brand
						</a>{" "}
						page.
					</p>
				</section>

				<section className="mt-6 print:mt-4">
					<h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">How it has come together</h2>
					<ol className="ml-1 mt-3 border-l border-neutral-300">
						{timeline.map(([when, what]) => (
							<li key={when} className="relative break-inside-avoid pb-2.5 pl-5 text-sm last:pb-0">
								<span className="absolute -left-[3px] top-2 size-1.5 rounded-full bg-neutral-900" aria-hidden="true" />
								<span className="font-semibold">{when}.</span> <span className="text-neutral-700">{what}</span>
							</li>
						))}
					</ol>
				</section>
				</div>

				<Section number="01" title="The problem">
					<p>
						Independent practitioners, such as osteopaths, physiotherapists and naturopaths, run small practices without shared infrastructure. Clients find them through word of mouth. Bookings are settled over calls and messages. Client notes live in notebooks and spreadsheets. Each practitioner rebuilds the same tools alone, and a client looking for care has no single place to compare who is available.
					</p>
				</Section>

				<Section number="02" title="What Carepath offers">
					<p>
						Each practitioner gets a public profile, a booking calendar and a private client record, in one workspace. Clients get one directory across every profession on the platform. Administrators can open a new profession to the platform without engineering work.
					</p>
					<dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 print:grid-cols-2">
						{sellingPoints.map((point) => (
							<div key={point.title} className="break-inside-avoid">
								<dt className="font-semibold">{point.title}</dt>
								<dd className="mt-1 text-neutral-700">{point.how}</dd>
							</div>
						))}
					</dl>
				</Section>

				<Section number="03" title="How the work changes">
					<div className="overflow-hidden rounded-md border border-neutral-300">
						<table className="w-full border-collapse text-left text-sm">
							<thead className="bg-neutral-100 text-xs uppercase tracking-wide text-neutral-600">
								<tr>
									<th className="px-4 py-2 font-semibold"> </th>
									<th className="px-4 py-2 font-semibold">Today</th>
									<th className="px-4 py-2 font-semibold">With Carepath</th>
								</tr>
							</thead>
							<tbody>
								{shifts.map(([area, before, after]) => (
									<tr key={area} className="break-inside-avoid border-t border-neutral-300 align-top">
										<th scope="row" className="px-4 py-2.5 font-semibold">
											{area}
										</th>
										<td className="px-4 py-2.5 text-neutral-600">{before}</td>
										<td className="px-4 py-2.5">{after}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<p className="mt-5 break-inside-avoid">
						<span className="font-semibold">An illustration.</span> An osteopath sees clients on two days at one clinic and on a third day at another. Today a client has to phone to learn which day and where. On Carepath each day is a schedule window tied to its own practice location, and the client picks the location they want. The client sees the address, the price and the times that are genuinely open, asks for one, and the booking is confirmed automatically, with the provider free to change it afterwards. The client&apos;s record is created when they ask, and matched to an earlier record if they have booked before.
					</p>
				</Section>

				<Section number="04" title="User journeys">
					<div className="space-y-6">
						<Journey title="A client" steps={clientJourney} />
						<Journey title="A provider" steps={providerJourney} />
						<Journey title="An administrator" steps={adminJourney} />
					</div>
				</Section>

				<Section number="05" title="One platform, several professions">
					<p className="mb-4">
						A Service is a profession on the platform. Each has its own providers, its own onboarding requirements and its own community chat group, and a practitioner who works in two professions holds a separate profile in each. Clients search across all of them, or within one.
					</p>
					<PlatformDiagram />
				</Section>

				<Section number="06" title="Where it stands">
					<p>
						Profiles, the directory, availability and bookings, client records, articles, a community chat group for each Service, choosing among a provider&apos;s locations at booking, phone verification, and the administrator&apos;s Service management are built and in use. Online payment collection through the platform is not switched on for providers yet.
					</p>
					<p className="mt-4 font-semibold">Next</p>
					<ul className="mt-1 list-disc space-y-1 pl-5 text-neutral-700">
						{upNext.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
				</Section>

				<footer className="mt-12 break-inside-avoid border-t-2 border-neutral-900 pt-5">
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Questions</p>
					<p className="mt-2">
						Please contact {CONTACT_NAME}, who prepared this document.
					</p>
					<p className="mt-1">
						<a href={`mailto:${CONTACT_EMAIL}`} className="font-medium underline underline-offset-4">
							{CONTACT_EMAIL}
						</a>
					</p>
				</footer>
			</article>
		</main>
	)
}
