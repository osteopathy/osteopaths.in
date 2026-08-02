import { SearchIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { useServerFn } from "@tanstack/react-start"
import { useEffect, useMemo, useState } from "react"
import type { SelectItem } from "#/components/form/config"
import { getOsteopathDirectoryFn } from "#/features/osteopathy/directory.functions"
import type { OsteopathDirectoryItem } from "#/features/osteopathy/types"
import { fetchCities, fetchCountries, fetchStates } from "#/lib/geo"

const careSteps = [
	{
		title: "Understand the approach",
		body: "Osteopathy focuses on movement, function, and whole-body context, with treatment plans tailored to your goals.",
	},
	{
		title: "Know your first visit",
		body: "Expect a conversation about your history, an assessment with your consent, and a practical discussion of options.",
	},
	{
		title: "Choose with confidence",
		body: "Compare experience, location, and profile details in one place before deciding who to contact.",
	},
] as const

const trustNotes = [
	"Profiles are reviewed before they appear publicly",
	"Compare by location, experience, and practice details",
	"Use the about guide first if you are new to osteopathy",
] as const

export function OsteopathyLandingPage() {
	const [query, setQuery] = useState("")
	const [country, setCountry] = useState("")
	const [state, setState] = useState("")
	const [city, setCity] = useState("")
	const [countryOptions, setCountryOptions] = useState<SelectItem[]>([])
	const [stateOptions, setStateOptions] = useState<SelectItem[]>([])
	const [cityOptions, setCityOptions] = useState<SelectItem[]>([])
	const [isGeoLoading, setIsGeoLoading] = useState(false)
	const getDirectory = useServerFn(getOsteopathDirectoryFn)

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
		}
	}, [query, country, state, city])

	const {
		data,
		isLoading: loading,
		error,
	} = useQuery({
		queryKey: ["osteopaths", "directory", filters],
		queryFn: () => getDirectory({ data: filters }),
	})

	const providers = (data?.providers || []) as OsteopathDirectoryItem[]

	return (
		<main className="min-h-[calc(100svh-4rem)] text-[#183329] dark:text-[#eef3e8]">
			<section className="relative overflow-hidden">
				<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_120%_at_0%_0%,rgba(111,163,139,0.22),transparent_60%),radial-gradient(70%_90%_at_100%_10%,rgba(222,177,151,0.2),transparent_55%)]" />
				<div className="mx-auto border border-[#234a3b]/15 bg-[#dce4d2]/40 p-6 shadow-[0_26px_70px_rgba(24,53,43,0.12)] backdrop-blur-sm sm:p-10 dark:border-white/15 dark:bg-[#18352b]/40">
					<Link
						to="/osteopathy/about"
						className="rounded-full border border-[#2d5847]/25 px-3 py-1.5 text-xs font-semibold text-[#254d3e] no-underline transition-colors hover:bg-white/60 dark:border-white/20 dark:text-[#d9e7d8] dark:hover:bg-white/10"
					>
						About osteopathy
					</Link>
					<h1 className="mt-4 font-['Avenir_Next','Gill_Sans',sans-serif] text-4xl font-semibold leading-tight tracking-tight text-[#173c30] sm:text-5xl dark:text-[#eff4e9]">
						Find an
						<Link
							to="/osteopathy/about"
							className="inline-flex items-center gap-2 px-2 font-semibold text-[#1f503e] underline underline-offset-4 transition hover:text-[#173f31] dark:text-[#a9c5ab]"
						>osteopath</Link>
						near you with confidence.
					</h1>
					<div id="directory" className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
						<label className="sr-only" htmlFor="provider-query">
							Search by name
						</label>
						<input
							id="provider-query"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							placeholder="Search by name, username, or clinic"
							className="min-h-11 w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-foreground outline-none transition focus:border-[#1f503e] dark:bg-[#10231d] dark:text-[#eef3e8]"
						/>

						<label className="sr-only" htmlFor="country-filter">
							Filter by country
						</label>
						<select
							id="country-filter"
							value={country}
							onChange={(event) => setCountry(event.target.value)}
							className="min-h-11 w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-foreground outline-none transition focus:border-[#1f503e] dark:bg-[#10231d] dark:text-[#eef3e8]"
						>
							<option value="">All countries</option>
							{countryOptions.map((item) => (
								<option key={item.value} value={item.value}>
									{item.label}
								</option>
							))}
						</select>

						<label className="sr-only" htmlFor="state-filter">
							Filter by state
						</label>
						<select
							id="state-filter"
							value={state}
							onChange={(event) => setState(event.target.value)}
							disabled={!country}
							className="min-h-11 w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-foreground outline-none transition disabled:cursor-not-allowed disabled:opacity-60 focus:border-[#1f503e] dark:bg-[#10231d] dark:text-[#eef3e8]"
						>
							<option value="">All states</option>
							{stateOptions.map((item) => (
								<option key={item.value} value={item.value}>
									{item.label}
								</option>
							))}
						</select>

						<label className="sr-only" htmlFor="city-filter">
							Filter by city
						</label>
						<select
							id="city-filter"
							value={city}
							onChange={(event) => setCity(event.target.value)}
							disabled={!state}
							className="min-h-11 w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-foreground outline-none transition disabled:cursor-not-allowed disabled:opacity-60 focus:border-[#1f503e] dark:bg-[#10231d] dark:text-[#eef3e8]"
						>
							<option value="">All cities</option>
							{cityOptions.map((item) => (
								<option key={item.value} value={item.value}>
									{item.label}
								</option>
							))}
						</select>
					</div>

					{isGeoLoading ? (
						<p className="mt-3 text-sm text-[#426256] dark:text-[#c2d3c3]">Loading location options...</p>
					) : null}
				</div>
			</section>

			<section className="px-4 pb-12">
				{loading ? <p className="mt-4 text-center text-sm text-muted-foreground">Loading providers...</p> : null}
				{error ? (
					<p className="mt-4 text-center text-sm text-red-700">
						{error instanceof Error ? error.message : "Unable to load providers"}
					</p>
				) : null}

				<section className="mx-auto mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{providers.map((provider) => (
						<article
							key={provider.id}
							className="group relative overflow-hidden rounded-[1.35rem] border border-[#234a3b]/15 bg-[#f5f3eb]/90 shadow-[0_12px_34px_rgba(24,53,43,0.08)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(24,53,43,0.14)] dark:border-white/15 dark:bg-[#17352a]/90"
						>
							<div className="relative min-h-28 overflow-hidden border-b border-[#234a3b]/10 bg-[#d6e3d3] p-5 dark:border-white/10 dark:bg-[#244d40]">
								<div className="pointer-events-none absolute -right-8 -top-16 size-44 rounded-full border-24 border-[#7aa18d]/35" />
								<div className="pointer-events-none absolute -bottom-20 left-10 size-40 rounded-full border-18 border-[#e1b89d]/35" />
								<div className="relative flex size-12 items-center justify-center rounded-xl bg-[#1b201b] text-lg font-semibold text-[#f5f3eb] shadow-sm dark:bg-[#f1f0e8] dark:text-[#1b201b]">
									{provider.username.slice(0, 1).toUpperCase()}
								</div>
							</div>
							<div className="p-5 sm:p-6">
								<div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-[#456356] dark:text-[#b9ceb9]">
									<span>@{provider.username}</span>
									<span aria-hidden="true">•</span>
									<span>{provider.placeName || "Independent practice"}</span>
								</div>
								<h3 className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-[#183329] dark:text-[#eef3e8]">
									<Link to="/$username" params={{ username: provider.username }} className="no-underline transition-colors hover:text-[#2f6652] dark:hover:text-[#b9ceb9]">
										{provider.placeName || "Osteopathic practice"}
									</Link>
								</h3>
								<p className="mt-3 flex flex-wrap gap-x-2 gap-y-1 text-sm font-medium text-[#345f4f] dark:text-[#afc7b4]">
									<span>{[provider.city, provider.state, provider.country].filter(Boolean).join(", ") || "Location on profile"}</span>
									{provider.yearsOfExperience ? <><span aria-hidden="true">•</span><span>{provider.yearsOfExperience}+ years</span></> : null}
								</p>
								{provider.description ? <p className="mt-5 line-clamp-3 text-base leading-relaxed text-[#40584d] dark:text-[#c4d3c5]">{provider.description}</p> : <p className="mt-5 text-base leading-relaxed text-[#40584d] dark:text-[#c4d3c5]">Explore this practitioner’s approach, services, and clinic details.</p>}
								<Link to="/$username" params={{ username: provider.username }} className="mt-6 inline-flex items-center gap-2 text-base font-semibold text-[#183329] no-underline transition-all group-hover:gap-3 dark:text-[#eef3e8]">
									View profile <span aria-hidden="true">↗</span>
								</Link>
							</div>
						</article>
					))}
				</section>

				{!loading && !error && providers.length === 0 ? (
					<section className="mx-auto mt-6 rounded-2xl border border-[#234a3b]/15 bg-[#f9f8f3] p-5 dark:border-white/15 dark:bg-[#17352a]">
						<p className="m-0 text-center text-sm text-muted-foreground">No active providers found with current filters.</p>
					</section>
				) : null}
			</section>
		</main>
	)
}
