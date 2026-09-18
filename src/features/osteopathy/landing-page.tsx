import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { useEffect, useMemo, useState } from "react"
import type { SelectItem } from "#/components/form/config"
import { osteopathDirectoryQueryOptions } from "./directory.query-options"
import { fetchCities, fetchCountries, fetchStates } from "#/lib/geo"
import type { PublicServiceSummary } from "#/features/services/directory.server"

type ServiceDirectoryPageProps = {
	service: Pick<PublicServiceSummary, "slug" | "name" | "description">
}

function buildCareSteps(serviceName: string) {
	return [
		{
			title: "Understand the approach",
			body: `${serviceName} providers on this directory bring their own practices and treatment plans, tailored to your goals.`,
		},
		{
			title: "Know your first visit",
			body: "Expect a conversation about your history, an assessment with your consent, and a practical discussion of options.",
		},
		{
			title: "Find with ease",
			body: `Through location and name you can find and contact a ${serviceName} provider nearby.`,
		},
	] as const
}

function buildTrustNotes(serviceName: string) {
	return [
		"Profiles are reviewed before they appear publicly",
		"Compare by location, experience, and practice details",
		`Use the about guide first if you are new to ${serviceName}`,
	] as const
}

export function ServiceDirectoryPage({ service }: ServiceDirectoryPageProps) {
	const careSteps = useMemo(() => buildCareSteps(service.name), [service.name])
	const trustNotes = useMemo(() => buildTrustNotes(service.name), [service.name])
	const [query, setQuery] = useState("")
	const [country, setCountry] = useState("")
	const [state, setState] = useState("")
	const [city, setCity] = useState("")
	const [page, setPage] = useState(1)
	const [countryOptions, setCountryOptions] = useState<SelectItem[]>([])
	const [stateOptions, setStateOptions] = useState<SelectItem[]>([])
	const [cityOptions, setCityOptions] = useState<SelectItem[]>([])
	const [isGeoLoading, setIsGeoLoading] = useState(false)

	useEffect(() => {
		let cancelled = false
		setIsGeoLoading(true)

		void fetchCountries()
			.then((items) => {
				if (!cancelled) {
					setCountryOptions(items)
				}
			})
			.finally(() => {
				if (!cancelled) {
					setIsGeoLoading(false)
				}
			})

		return () => {
			cancelled = true
		}
	}, [])

	useEffect(() => {
		if (!country) {
			setStateOptions([])
			setState("")
			setCityOptions([])
			setCity("")
			return
		}

		let cancelled = false
		setIsGeoLoading(true)
		setState("")
		setCityOptions([])
		setCity("")

		void fetchStates(country)
			.then((items) => {
				if (!cancelled) {
					setStateOptions(items)
				}
			})
			.finally(() => {
				if (!cancelled) {
					setIsGeoLoading(false)
				}
			})

		return () => {
			cancelled = true
		}
	}, [country])

	useEffect(() => {
		if (!country || !state) {
			setCityOptions([])
			setCity("")
			return
		}

		let cancelled = false
		setIsGeoLoading(true)
		setCity("")

		void fetchCities(country, state)
			.then((items) => {
				if (!cancelled) {
					setCityOptions(items)
				}
			})
			.finally(() => {
				if (!cancelled) {
					setIsGeoLoading(false)
				}
			})

		return () => {
			cancelled = true
		}
	}, [country, state])

	const filters = useMemo(() => {
		return {
			q: query.trim() || undefined,
			country: country.trim() || undefined,
			state: state.trim() || undefined,
			city: city.trim() || undefined,
			page,
		}
	}, [query, country, state, city, page])

	const { data, isLoading, error } = useQuery(osteopathDirectoryQueryOptions(service.slug, filters))
	const providers = data?.providers ?? []
	const totalPages = data?.totalPages ?? 1

	useEffect(() => {
		setPage(1)
	}, [query, country, state, city])

	return (
		<main className="min-h-screen overflow-hidden bg-[#f5f7ef] text-[#193b35] dark:bg-[#10231d] dark:text-[#eef3e8]">
			<div className="mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-8">
				<section className="grid gap-8 py-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-end lg:py-16">
					<div>
						<p className="mb-5 inline-flex rounded-full bg-[#d9e879] px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-[#193b35]">A clearer way into care</p>
						<h1 className="max-w-3xl font-[Georgia,serif] text-6xl leading-[0.92] tracking-[-0.045em] sm:text-8xl">Find <em className="text-[#2f8068]">{service.name}</em> that makes sense for you.</h1>
						<p className="mt-7 max-w-xl text-lg leading-8 text-[#4f6d63] dark:text-[#b9d0c5] sm:text-xl">{service.description || `Explore ${service.name} providers by place and practice, then take the time to choose someone who fits your needs.`}</p>
						<div className="mt-8 flex flex-wrap gap-3">
							<a href="#directory" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#193b35] px-6 py-3 text-sm font-bold text-white no-underline transition-transform hover:-translate-y-0.5 dark:bg-[#d9e879] dark:text-[#193b35]">Find a provider</a>
							<Link to="/$service/about" params={{ service: service.slug }} className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#193b35]/20 px-6 py-3 text-sm font-bold text-[#193b35] no-underline transition-colors hover:bg-white dark:border-white/20 dark:text-[#eef3e8] dark:hover:bg-white/10">Understand {service.name}</Link>
						</div>
					</div>
					<div className="relative min-h-80 overflow-hidden rounded-[2rem] bg-[#2f8068] p-4 shadow-[18px_18px_0_#d9e879] sm:min-h-96">
						<img src="/Woman%20on%20bed%20holding%20hand.jpg" alt="A practitioner speaking with a patient" className="h-full min-h-72 w-full rounded-[1.4rem] object-cover dark:opacity-90" />
						<div className="absolute bottom-8 left-8 max-w-60 rounded-2xl bg-[#193b35] p-4 text-sm font-semibold leading-6 text-white shadow-xl">The first visit starts with a conversation.</div>
					</div>
				</section>

				<section id="directory" className="scroll-mt-6 rounded-[2rem] bg-[#193b35] p-6 text-[#f5f7ef] sm:p-9 lg:p-11">
					<div className="flex flex-col justify-between gap-5 border-b border-[#8dd2ba]/30 pb-7 sm:flex-row sm:items-end">
						<div>
							<p className="text-sm font-black uppercase tracking-[0.18em] text-[#d9e879]">01 / Find your care</p>
							<h2 className="mt-3 max-w-2xl font-[Georgia,serif] text-4xl leading-none sm:text-5xl">Search.</h2>
						</div>
						<p className="max-w-sm text-sm leading-7 text-[#b9d0c5]">Start with a name, clinic, or place. You can refine the results as you go.</p>
					</div>
					<div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
						<label className="sr-only" htmlFor="provider-query">Search by name</label>
						<input id="provider-query" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, username, or clinic" className="min-h-12 w-full rounded-xl border border-[#8dd2ba]/30 bg-[#f5f7ef] px-4 py-3 text-sm text-[#193b35] outline-none transition placeholder:text-[#4f6d63]/70 focus:border-[#d9e879]" />

						<label className="sr-only" htmlFor="country-filter">Filter by country</label>
						<select id="country-filter" value={country} onChange={(event) => setCountry(event.target.value)} className="min-h-12 w-full rounded-xl border border-[#8dd2ba]/30 bg-[#f5f7ef] px-4 py-3 text-sm text-[#193b35] outline-none transition focus:border-[#d9e879]">
							<option value="">All countries</option>
							{countryOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
						</select>

						<label className="sr-only" htmlFor="state-filter">Filter by state</label>
						<select id="state-filter" value={state} onChange={(event) => setState(event.target.value)} disabled={!country} className="min-h-12 w-full rounded-xl border border-[#8dd2ba]/30 bg-[#f5f7ef] px-4 py-3 text-sm text-[#193b35] outline-none transition disabled:cursor-not-allowed disabled:opacity-50 focus:border-[#d9e879]">
							<option value="">All states</option>
							{stateOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
						</select>

						<label className="sr-only" htmlFor="city-filter">Filter by city</label>
						<select id="city-filter" value={city} onChange={(event) => setCity(event.target.value)} disabled={!state} className="min-h-12 w-full rounded-xl border border-[#8dd2ba]/30 bg-[#f5f7ef] px-4 py-3 text-sm text-[#193b35] outline-none transition disabled:cursor-not-allowed disabled:opacity-50 focus:border-[#d9e879]">
							<option value="">All cities</option>
							{cityOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
						</select>
					</div>
					{isGeoLoading ? <p className="mt-3 text-sm text-[#b9d0c5]">Loading location options...</p> : null}
				</section>

				<section className="pb-12 pt-10">
					{isLoading ? <p className="text-center text-sm text-[#4f6d63] dark:text-[#b9d0c5]">Loading providers...</p> : null}
					{error ? <p className="text-center text-sm text-[#a34f42] dark:text-[#f0aa9b]">{error instanceof Error ? error.message : "Unable to load providers"}</p> : null}

					<section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
						{providers.map((provider) => (
							<article key={provider.id} className="group grid w-full min-w-0 overflow-hidden rounded-[1.5rem] border border-[#193b35]/20 bg-[#f5f7ef] transition-shadow hover:shadow-[8px_8px_0_#d9e879] dark:border-white/15 dark:bg-[#193b35] lg:grid-cols-1">
								<div className="flex min-w-0 flex-col p-5 sm:p-6 lg:p-7">
									<div className="flex items-start justify-between gap-4">
										{provider.profilePhotoUrl ? (
											<img src={provider.profilePhotoUrl} alt={`${provider.placeName || provider.username} profile`} className="size-16 shrink-0 rounded-full object-cover ring-2 ring-[#d9e879]" />
										) : (
											<div className="grid size-16 shrink-0 place-items-center rounded-full bg-[#d9e879] text-lg font-black text-[#193b35]">{provider.username.slice(0, 1).toUpperCase()}</div>
										)}
										<span className="text-xs font-black uppercase tracking-[0.14em] text-[#2f8068]">Profile</span>
									</div>
									<div className="mt-4">
										<div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 wrap-break-word text-sm font-semibold text-[#4f6d63] dark:text-[#b9d0c5]">
											<span className="wrap-break-word">@{provider.username}</span><span aria-hidden="true">•</span><span className="wrap-break-word">{provider.placeName || "Independent practice"}</span>
										</div>
										<h3 className="mt-2 font-[Georgia,serif] text-2xl leading-tight text-[#193b35] dark:text-[#eef3e8]">
											<Link to="/$service" params={{ service: provider.username }} className="wrap-break-word no-underline transition-colors hover:text-[#2f8068]">{provider.placeName || `${service.name} practice`}</Link>
										</h3>
										<p className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-sm font-medium text-[#4f6d63] dark:text-[#b9d0c5]">
											<span>{[provider.city, provider.state, provider.country].filter(Boolean).join(", ") || "Location on profile"}</span>
											{provider.yearsOfExperience ? <><span aria-hidden="true">•</span><span>{provider.yearsOfExperience}+ years</span></> : null}
										</p>
										{provider.description ? <p className="mt-3 line-clamp-2 text-base leading-relaxed text-[#4f6d63] dark:text-[#b9d0c5]">{provider.description}</p> : <p className="mt-3 text-base leading-relaxed text-[#4f6d63] dark:text-[#b9d0c5]">Explore this practitioner’s approach, services, and clinic details.</p>}
										<Link to="/$service" params={{ service: provider.username }} className="mt-4 inline-flex items-center gap-2 text-base font-bold text-[#193b35] no-underline transition-all group-hover:gap-3 dark:text-[#eef3e8]">View profile <span aria-hidden="true">↗</span></Link>
									</div>
								</div>
							</article>
						))}
					</section>

					{!isLoading && !error && totalPages > 1 ? (
						<nav aria-label="Directory pagination" className="mt-8 flex items-center justify-center gap-3">
							<button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-full border border-[#193b35]/20 px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/20">Previous</button>
							<span className="text-sm font-semibold text-[#4f6d63] dark:text-[#b9d0c5]">Page {page} of {totalPages}</span>
							<button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page === totalPages} className="rounded-full border border-[#193b35]/20 px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/20">Next</button>
						</nav>
					) : null}

					{!isLoading && !error && providers.length === 0 ? <section className="mt-6 border-l-4 border-[#d9e879] bg-[#edf3c9] p-5 dark:bg-[#2a4037]"><p className="m-0 text-center text-sm text-[#193b35] dark:text-[#eef3e8]">No active providers found with current filters.</p></section> : null}
				</section>

				<section id="how-it-works" className="grid gap-8 border-t border-[#193b35]/15 py-14 dark:border-white/15 sm:py-20 lg:grid-cols-[0.7fr_1.3fr]">
					<div>
						<p className="text-sm font-black uppercase tracking-[0.18em] text-[#2f8068]">02 / Before you choose</p>
						<h2 className="mt-4 max-w-md font-[Georgia,serif] text-4xl leading-tight sm:text-5xl">A good first visit is a conversation.</h2>
					</div>
					<div className="grid gap-5 sm:grid-cols-3">
						{careSteps.map((step, index) => <article key={step.title} className="border-t-4 border-[#8dd2ba] pt-4 dark:border-[#6f9e90]"><p className="text-sm font-black text-[#2f8068]">0{index + 1}</p><h3 className="mt-7 text-lg font-black">{step.title}</h3><p className="mt-2 text-sm leading-7 text-[#4f6d63] dark:text-[#b9d0c5]">{step.body}</p></article>)}
					</div>
				</section>

				<footer className="flex flex-col justify-between gap-4 border-t border-[#193b35]/15 py-7 text-sm text-[#4f6d63] dark:border-white/15 dark:text-[#b9d0c5] sm:flex-row sm:items-center">
					<p>This directory helps you begin with better questions.</p>
					<ul className="flex flex-wrap gap-x-5 gap-y-2 font-semibold">{trustNotes.map((note) => <li key={note}>{note}</li>)}</ul>
				</footer>
			</div>
		</main>
	)
}
