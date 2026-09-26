import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { allProvidersSearchQueryOptions, visibleServicesQueryOptions } from "./directory.query-options"
import type { CrossServiceProviderResult } from "./directory.server"
import { useLocationFilters } from "./use-location-filters"

function ServiceFilterTag({
	label,
	active,
	onClick,
}: {
	label: string
	active: boolean
	onClick: () => void
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			aria-pressed={active}
			className={
				active
					? "inline-flex items-center rounded-full border border-[#193b35] bg-[#193b35] px-5 py-2.5 text-sm font-bold text-[#f5f7ef] transition-colors dark:border-white/40"
					: "inline-flex items-center rounded-full border border-[#193b35]/20 bg-transparent px-5 py-2.5 text-sm font-bold text-[#193b35] transition-colors hover:border-[#193b35]/40 dark:border-white/15 dark:text-[#eef3e8] dark:hover:border-white/30"
			}
		>
			{label}
		</button>
	)
}

/**
 * A single cross-Service provider result — used by both the global search
 * results grid and the "browse all providers" grid below the Service cards.
 * Unlike `ProviderPreviewChip` (a small pill inside a Service's own card),
 * this is a full card since it also has to carry which Service the provider
 * belongs to.
 */
function ProviderResultCard({ provider }: { provider: CrossServiceProviderResult }) {
	const location = [provider.city, provider.state, provider.country].filter(Boolean).join(", ")

	return (
		<Link
			to="/$service"
			params={{ service: provider.username }}
			className="flex flex-col gap-3 rounded-2xl border border-[#193b35]/15 bg-white p-5 text-[#193b35] no-underline transition-shadow hover:shadow-[6px_6px_0_#d9e879] dark:border-white/10 dark:bg-[#16302a] dark:text-[#eef3e8]"
		>
			<div className="flex items-center gap-3">
				{provider.profilePhotoUrl ? (
					<img src={provider.profilePhotoUrl} alt="" className="size-12 shrink-0 rounded-full object-cover" />
				) : (
					<span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#d9e879] text-base font-black text-[#193b35]">
						{(provider.placeName || provider.username).slice(0, 1).toUpperCase()}
					</span>
				)}
				<div className="min-w-0">
					<p className="m-0 truncate text-sm font-bold">{provider.placeName || `@${provider.username}`}</p>
					<p className="m-0 truncate text-xs text-[#4f6d63] dark:text-[#b9d0c5]">@{provider.username}</p>
				</div>
			</div>

			<div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4f6d63] dark:text-[#b9d0c5]">
				{location ? <span>{location}</span> : null}
				{location && provider.yearsOfExperience ? <span aria-hidden="true">·</span> : null}
				{provider.yearsOfExperience ? <span>{provider.yearsOfExperience}+ years experience</span> : null}
			</div>

			{provider.description ? (
				<p className="m-0 line-clamp-2 text-sm leading-relaxed text-[#4f6d63] dark:text-[#b9d0c5]">{provider.description}</p>
			) : null}

			<div className="mt-1 flex items-center justify-between gap-3">
				<span className="inline-flex w-fit items-center rounded-full bg-[#edf3c9] px-3 py-1 text-[10px] font-black uppercase tracking-[0.1em] text-[#193b35] dark:bg-[#2a4037] dark:text-[#eef3e8]">
					{provider.serviceName}
				</span>
				<span className="text-xs font-bold text-[#2f8068]">View profile ↗</span>
			</div>
		</Link>
	)
}

/**
 * Debounces a fast-changing value (a search box) so we don't fire a server
 * request on every keystroke. Mirrors the local `useState` + `setTimeout`
 * pattern already used for `q` filters elsewhere in this codebase's
 * directory pages (see `src/features/osteopathy/landing-page.tsx`) rather
 * than pulling in a debounce library.
 */
function useDebouncedValue<T>(value: T, delayMs: number): T {
	const [debounced, setDebounced] = useState(value)

	useEffect(() => {
		const timer = setTimeout(() => setDebounced(value), delayMs)
		return () => clearTimeout(timer)
	}, [value, delayMs])

	return debounced
}

const ALL_PROVIDERS_PAGE_SIZE = 24

const LOCATION_SELECT_CLASS =
	"min-h-12 w-full rounded-xl border border-[#193b35]/20 bg-white px-4 py-3 text-sm text-[#193b35] outline-none transition focus:border-[#2f8068] disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-[#16302a] dark:text-[#eef3e8]"

/**
 * The site's neutral `/` landing page. Leads with providers, not Services:
 * a global search box (searches provider name/clinic/city across every
 * visible Service) and an always-visible "browse all providers" merged grid
 * — both powered by `searchAllVisibleProviders` — let someone who already
 * knows roughly who/what they're looking for reach a provider directly,
 * without first picking a Service. Every visible (`active`/`retired`)
 * Service is still listed, as a compact row of tags below the provider
 * grid, each linking to that Service's own `/$service` directory for the
 * full, filterable listing this page never paginates or replaces.
 */
export function ServiceHubPage() {
	const { data, isLoading, error } = useQuery(visibleServicesQueryOptions())
	const services = data ?? []

	const [searchInput, setSearchInput] = useState("")
	const debouncedQuery = useDebouncedValue(searchInput.trim(), 300)
	const isSearching = debouncedQuery.length > 0

	const [selectedServiceSlug, setSelectedServiceSlug] = useState<string | null>(null)
	const selectedService = selectedServiceSlug ? services.find((service) => service.slug === selectedServiceSlug) : undefined

	const { country, setCountry, state, setState, city, setCity, countryOptions, stateOptions, cityOptions, isGeoLoading } =
		useLocationFilters()
	// Only the filters that are actually set are included, so an unfiltered
	// hub keeps the exact query key the route loader preloaded.
	const locationFilters = {
		...(country ? { country } : {}),
		...(state ? { state } : {}),
		...(city ? { city } : {}),
	}
	const hasLocationFilter = Boolean(country)

	const searchResults = useQuery({
		...allProvidersSearchQueryOptions({
			q: debouncedQuery,
			serviceSlug: selectedServiceSlug ?? undefined,
			...locationFilters,
			pageSize: ALL_PROVIDERS_PAGE_SIZE,
		}),
		enabled: isSearching,
	})

	// Always fetched (independent of the search box) for the "browse all
	// providers" section below the Service filter tags — also respects the
	// selected Service filter, same as the search results above.
	const allProviders = useQuery(
		allProvidersSearchQueryOptions({
			serviceSlug: selectedServiceSlug ?? undefined,
			...locationFilters,
			pageSize: ALL_PROVIDERS_PAGE_SIZE,
		}),
	)

	return (
		<main className="min-h-screen overflow-hidden bg-[#f5f7ef] text-[#193b35] dark:bg-[#10231d] dark:text-[#eef3e8]">
			<div className="mx-auto max-w-6xl px-4 py-5 sm:px-8 sm:py-8">
				<section className="grid gap-8 py-10 lg:py-16">
					<p className="mb-5 inline-flex w-fit rounded-full bg-[#d9e879] px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-[#193b35]">A clearer way into care</p>
					<h1 className="max-w-3xl font-[Georgia,serif] text-5xl leading-[0.95] tracking-[-0.04em] sm:text-7xl">Find the right <em className="text-[#2f8068]">care</em> for you.</h1>
					<p className="max-w-xl text-lg leading-8 text-[#4f6d63] dark:text-[#b9d0c5] sm:text-xl">Browse every service on the platform, then step into the directory that fits what you're looking for.</p>

					<div className="max-w-xl">
						<label htmlFor="hub-provider-search" className="sr-only">
							Search providers by name, clinic, or city
						</label>
						<input
							id="hub-provider-search"
							type="search"
							value={searchInput}
							onChange={(event) => setSearchInput(event.target.value)}
							placeholder="Search providers by name, clinic, or city across every service..."
							className="min-h-14 w-full rounded-full border border-[#193b35]/20 bg-white px-6 py-4 text-base text-[#193b35] outline-none transition placeholder:text-[#4f6d63]/70 focus:border-[#2f8068] dark:border-white/15 dark:bg-[#16302a] dark:text-[#eef3e8]"
						/>
					</div>

					<div className="grid max-w-3xl gap-3 sm:grid-cols-3">
						<label className="sr-only" htmlFor="hub-country-filter">
							Filter by country
						</label>
						<select
							id="hub-country-filter"
							value={country}
							onChange={(event) => setCountry(event.target.value)}
							className={LOCATION_SELECT_CLASS}
						>
							<option value="">All countries</option>
							{countryOptions.map((item) => (
								<option key={item.value} value={item.value}>
									{item.label}
								</option>
							))}
						</select>

						<label className="sr-only" htmlFor="hub-state-filter">
							Filter by state
						</label>
						<select
							id="hub-state-filter"
							value={state}
							onChange={(event) => setState(event.target.value)}
							disabled={!country}
							className={LOCATION_SELECT_CLASS}
						>
							<option value="">All states</option>
							{stateOptions.map((item) => (
								<option key={item.value} value={item.value}>
									{item.label}
								</option>
							))}
						</select>

						<label className="sr-only" htmlFor="hub-city-filter">
							Filter by city
						</label>
						<select
							id="hub-city-filter"
							value={city}
							onChange={(event) => setCity(event.target.value)}
							disabled={!state}
							className={LOCATION_SELECT_CLASS}
						>
							<option value="">All cities</option>
							{cityOptions.map((item) => (
								<option key={item.value} value={item.value}>
									{item.label}
								</option>
							))}
						</select>
					</div>
					{isGeoLoading ? <p className="text-sm text-[#4f6d63] dark:text-[#b9d0c5]">Loading location options...</p> : null}

					{!isLoading && !error && services.length > 0 ? (
						<div className="flex flex-wrap gap-3">
							<ServiceFilterTag label="All services" active={selectedServiceSlug === null} onClick={() => setSelectedServiceSlug(null)} />
							{services.map((service) => (
								<ServiceFilterTag
									key={service.id}
									label={service.name}
									active={selectedServiceSlug === service.slug}
									onClick={() => setSelectedServiceSlug((current) => (current === service.slug ? null : service.slug))}
								/>
							))}
						</div>
					) : null}
					{isLoading ? <p className="text-sm text-[#4f6d63] dark:text-[#b9d0c5]">Loading services...</p> : null}
					{error ? <p className="text-sm text-[#a34f42] dark:text-[#f0aa9b]">{error instanceof Error ? error.message : "Unable to load services"}</p> : null}
				</section>

				{isSearching ? (
					<section className="pb-12">
						<h2 className="mb-4 font-[Georgia,serif] text-2xl">Search results for &ldquo;{debouncedQuery}&rdquo;</h2>
						{searchResults.isLoading ? <p className="text-sm text-[#4f6d63] dark:text-[#b9d0c5]">Searching...</p> : null}
						{searchResults.error ? (
							<p className="text-sm text-[#a34f42] dark:text-[#f0aa9b]">
								{searchResults.error instanceof Error ? searchResults.error.message : "Unable to search providers"}
							</p>
						) : null}
						{!searchResults.isLoading && !searchResults.error && (searchResults.data?.providers.length ?? 0) === 0 ? (
							<section className="border-l-4 border-[#d9e879] bg-[#edf3c9] p-5 dark:bg-[#2a4037]">
								<p className="m-0 text-sm text-[#193b35] dark:text-[#eef3e8]">No providers match &ldquo;{debouncedQuery}&rdquo;.</p>
							</section>
						) : null}
						{searchResults.data && searchResults.data.providers.length > 0 ? (
							<section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
								{searchResults.data.providers.map((provider) => (
									<ProviderResultCard key={provider.id} provider={provider} />
								))}
							</section>
						) : null}
					</section>
				) : (
					<section className="pb-12">
						<div className="mb-4 flex flex-wrap items-center justify-between gap-3">
							<h2 className="font-[Georgia,serif] text-2xl">{selectedService ? `${selectedService.name} providers` : "Browse all providers"}</h2>
							{selectedService ? (
								<Link
									to="/$service"
									params={{ service: selectedService.slug }}
									className="text-sm font-bold text-[#2f8068] no-underline hover:underline"
								>
									View full {selectedService.name} directory ↗
								</Link>
							) : null}
						</div>
						<p className="mb-6 max-w-xl text-sm text-[#4f6d63] dark:text-[#b9d0c5]">
							{selectedService
								? `Every visible ${selectedService.name} provider.`
								: "Every provider across every service, in one place — no need to pick a service first."}
						</p>

						{allProviders.isLoading ? <p className="text-sm text-[#4f6d63] dark:text-[#b9d0c5]">Loading providers...</p> : null}
						{allProviders.error ? (
							<p className="text-sm text-[#a34f42] dark:text-[#f0aa9b]">
								{allProviders.error instanceof Error ? allProviders.error.message : "Unable to load providers"}
							</p>
						) : null}
						{!allProviders.isLoading && !allProviders.error && (allProviders.data?.providers.length ?? 0) === 0 ? (
							<section className="border-l-4 border-[#d9e879] bg-[#edf3c9] p-5 dark:bg-[#2a4037]">
								<p className="m-0 text-sm text-[#193b35] dark:text-[#eef3e8]">
										{hasLocationFilter ? "No providers found for this location." : "No providers are visible right now."}
									</p>
							</section>
						) : null}
						{allProviders.data && allProviders.data.providers.length > 0 ? (
							<>
								<section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
									{allProviders.data.providers.map((provider) => (
										<ProviderResultCard key={provider.id} provider={provider} />
									))}
								</section>
								{/*
								 * v1: capped at ALL_PROVIDERS_PAGE_SIZE (24) with no pagination
								 * UI. If total exceeds pageSize, later providers simply aren't
								 * shown here yet — a reasonable follow-up (page/"load more"
								 * control) rather than something worth over-building now.
								 */}
								{allProviders.data.total > allProviders.data.providers.length ? (
									<p className="mt-4 text-xs text-[#4f6d63] dark:text-[#b9d0c5]">
										Showing {allProviders.data.providers.length} of {allProviders.data.total} providers. Use search above to narrow results.
									</p>
								) : null}
							</>
						) : null}
					</section>
				)}
			</div>
		</main>
	)
}
