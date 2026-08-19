import { Link } from '@tanstack/react-router'

type LegalPageProps = {
	label: string
	title: string
	intro: string
	sections: Array<{ heading: string; body: React.ReactNode }>
}

const legalReviewNote = (
	<p>
		<strong>Draft for legal review.</strong> The legal entity, governing law, privacy contact,
		retention periods, and rights-request process are still to be confirmed.
	</p>
)

function LegalPage({ label, title, intro, sections }: LegalPageProps) {
	return (
		<main className="min-h-screen bg-[#f5f7ef] px-4 py-12 text-[#193b35] dark:bg-[#10231d] dark:text-[#eef3e8] sm:py-16">
			<div className="page-wrap grid gap-10 lg:grid-cols-[14rem_minmax(0,46rem)] lg:gap-16">
				<aside className="hidden lg:block lg:pt-2">
					<p className="text-xs font-black uppercase tracking-[0.18em] text-[#2f8068]">Legal</p>
					<nav aria-label="Legal pages" className="mt-5 flex flex-col gap-2 text-sm">
						<Link to="/terms-and-conditions" className="rounded-lg px-3 py-2 no-underline hover:bg-white dark:hover:bg-white/10">
							Terms and Conditions
						</Link>
						<Link to="/privacy-policy" className="rounded-lg px-3 py-2 no-underline hover:bg-white dark:hover:bg-white/10">
							Privacy Policy
						</Link>
					</nav>
				</aside>
				<div>
					<header className="max-w-3xl">
						<p className="text-xs font-black uppercase tracking-[0.18em] text-[#2f8068]">{label}</p>
						<h1 className="mt-5 font-[Georgia,serif] text-5xl font-normal leading-[0.98] tracking-[-0.04em] sm:text-7xl">{title}</h1>
						<p className="mt-7 max-w-2xl text-lg leading-8 text-[#4f6d63] dark:text-[#b9d0c5] sm:text-xl">{intro}</p>
						<p className="mt-5 text-sm text-[#60736b] dark:text-[#afc3b5]">Effective date: To be confirmed</p>
					</header>
					<article className="article-body mt-10 max-w-3xl">
						{legalReviewNote}
						{sections.map((section) => (
							<section key={section.heading}>
								<h2>{section.heading}</h2>
								{section.body}
							</section>
						))}
					</article>
					<nav aria-label="Related legal page" className="mt-12 flex flex-wrap gap-4 border-t border-[#193b35]/15 pt-6 text-sm dark:border-white/15">
						<Link to="/" className="font-semibold no-underline hover:underline">Back to osteopaths.in</Link>
						<Link to={title === 'Privacy Policy' ? '/terms-and-conditions' : '/privacy-policy'} className="font-semibold no-underline hover:underline">
							Read the {title === 'Privacy Policy' ? 'Terms and Conditions' : 'Privacy Policy'}
						</Link>
					</nav>
				</div>
			</div>
		</main>
	)
}

export function TermsAndConditionsPage() {
	return (
		<LegalPage
			label="Terms and Conditions"
			title="Terms and Conditions"
			intro="The rules for using osteopaths.in to discover service providers, review public profiles, and request appointments."
			sections={[
				{
					heading: '1. A directory, not a care provider',
					body: <p>osteopaths.in helps Clients understand, compare, and connect with independent osteopaths. The platform does not provide osteopathic care or guarantee a provider&apos;s claims, availability, or outcome.</p>,
				},
				{
					heading: '2. Public profiles and provider content',
					body: <p>Service providers author the public profiles, offerings, practice locations, credentials, articles, FAQs, testimonials, and social links they choose to publish. Providers are responsible for keeping that information accurate and for the services they provide.</p>,
				},
				{
					heading: '3. Booking requests and Client records',
					body: <p>A Client can send a booking request with contact details, an offering, a practice location, a preferred time, and notes. The service provider decides how to respond and owns its Client and Appointment records. A booking request is not a confirmed Appointment until the provider accepts it.</p>,
				},
				{
					heading: '4. Provider workspace',
					body: <p>Service providers may use onboarding, appointments, Conversations, uploads, notifications, and analytics to manage their practice. Providers must use the workspace lawfully, protect their access, and avoid publishing information they do not have permission to share.</p>,
				},
				{
					heading: '5. Contact and changes',
					body: <p>These terms should identify the legal entity, governing law, contact route, suspension rules, intellectual-property terms, and effective date after legal-owner review. We may update the page when the platform or its responsibilities change.</p>,
				},
			]}
		/>
	)
}

export function PrivacyPolicyPage() {
	return (
		<LegalPage
			label="Privacy Policy"
			title="Privacy Policy"
			intro="How osteopaths.in handles information when Clients browse the directory, contact a service provider, or providers build their public presence."
			sections={[
				{
					heading: '1. Information we handle',
					body: <p>We handle information needed to operate a public osteopathy directory and provider workspace, including User identity details, public profile content, booking information, messages, uploads, analytics, and technical information such as theme preferences and cookies.</p>,
				},
				{
					heading: '2. Public profiles',
					body: <p>Public profiles may include a provider&apos;s name, credentials, description, practice locations, offerings, contact details, testimonials, articles, FAQs, events, and social links. Providers choose what they publish, and Clients should avoid sharing sensitive information in public areas.</p>,
				},
				{
					heading: '3. Booking requests and Client profiles',
					body: <p>Booking requests can include a Client&apos;s name, phone, optional email, requested offering, practice location, preferred time, and notes. A service provider receives and manages the resulting Appointment and its private Client profile for that practice.</p>,
				},
				{
					heading: '4. Provider workspace data',
					body: <p>Provider onboarding and workspace features may process profile details, credentials, availability, messages, uploads, notifications, and analytics so service providers can manage their practice and respond to Clients.</p>,
				},
				{
					heading: '5. Retention, rights, and contact',
					body: <p>The final policy should state retention, deletion, access, correction, export, objection, security, cookie, international-transfer, and privacy-contact details after the legal owner confirms them. The current implementation does not yet record policy-version consent history.</p>,
				},
			]}
		/>
	)
}
