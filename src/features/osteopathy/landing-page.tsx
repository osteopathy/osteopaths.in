import {
	SearchIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { useServerFn } from "@tanstack/react-start"
import { useEffect, useMemo, useState } from "react"
import type { SelectItem } from "#/components/form/config"
import { getOsteopathDirectoryFn } from "#/features/osteopathy/directory.functions"
import type { OsteopathDirectoryItem } from "#/features/osteopathy/types"
import { fetchCities, fetchCountries, fetchStates } from "#/lib/geo"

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
		<main className="min-h-[calc(100svh-4rem)] bg-[#f4f1e9] text-[#183329] dark:bg-[#10231d] dark:text-[#eef3e8]">
			<section className="page-wrap px-4 py-16 sm:py-20">
				<div className="mx-auto max-w-5xl rounded-[2rem] border border-[#234a3b]/15 bg-[#dce4d2] p-8 shadow-[0_30px_80px_rgba(24,53,43,0.1)] dark:border-white/15 dark:bg-[#18352b] sm:p-10">
					<p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3f6958] dark:text-[#a8c4a7]">About osteopathy</p>
					<h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#173c30] sm:text-5xl dark:text-[#eff4e9]">
						Find an osteopath near you
					</h1>
					<p className="mt-4 max-w-2xl text-sm leading-7 text-[#426256] dark:text-[#c2d3c3] sm:text-base">
						Learn about osteopathy and then browse practitioners by name, country, state, or city.
					</p>

					<div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
						<input
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							placeholder="Search by name, username or clinic"
							className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-foreground outline-none transition focus:border-[#1f503e] dark:bg-[#10231d] dark:text-[#eef3e8]"
						/>
						<select
							value={country}
							onChange={(event) => setCountry(event.target.value)}
							className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-foreground outline-none transition focus:border-[#1f503e] dark:bg-[#10231d] dark:text-[#eef3e8]"
						>
							<option value="">All countries</option>
							{countryOptions.map((item) => (
								<option key={item.value} value={item.value}>
									{item.label}
								</option>
							))}
						</select>
						<select
							value={state}
							onChange={(event) => setState(event.target.value)}
							disabled={!country}
							className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-foreground outline-none transition disabled:cursor-not-allowed disabled:opacity-60 focus:border-[#1f503e] dark:bg-[#10231d] dark:text-[#eef3e8]"
						>
							<option value="">All states</option>
							{stateOptions.map((item) => (
								<option key={item.value} value={item.value}>
									{item.label}
								</option>
							))}
						</select>
						<select
							value={city}
							onChange={(event) => setCity(event.target.value)}
							disabled={!state}
							className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-foreground outline-none transition disabled:cursor-not-allowed disabled:opacity-60 focus:border-[#1f503e] dark:bg-[#10231d] dark:text-[#eef3e8]"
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
						<p className="mt-3 text-sm text-[#426256] dark:text-[#c2d3c3]">Loading location options…</p>
					) : null}
				</div>
			</section>

			<section className="page-wrap px-4 pb-20">
				{loading ? <p className="text-center text-sm text-muted-foreground">Loading providers...</p> : null}
				{error ? (
					<p className="text-center text-sm text-red-700">
						{error instanceof Error ? error.message : "Unable to load providers"}
					</p>
				) : null}

				<section className="mx-auto mt-6 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{providers.map((provider) => (
						<article
							key={provider.id}
							className="rounded-2xl border border-[#234a3b]/15 bg-[#f9f8f3] p-5 dark:border-white/15 dark:bg-[#17352a]"
						>
							<h3 className="m-0 text-lg font-semibold text-foreground">
								<Link to="/$username" params={{ username: provider.username }} className="underline">
									@{provider.username}
								</Link>
							</h3>
							<p className="mt-1 text-sm text-muted-foreground">
								{provider.placeName || "Independent Practice"}
							</p>
							<p className="mt-1 text-xs text-muted-foreground">
								{[provider.city, provider.state, provider.country].filter(Boolean).join(", ") ||
									"Location not provided"}
							</p>
							{provider.yearsOfExperience ? (
								<p className="mt-2 text-xs text-muted-foreground">
									{provider.yearsOfExperience} years of experience
								</p>
							) : null}
							{provider.description ? (
								<p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{provider.description}</p>
							) : null}
						</article>
					))}
				</section>

				{!loading && !error && providers.length === 0 ? (
					<section className="mx-auto mt-6 max-w-6xl rounded-2xl border border-[#234a3b]/15 bg-[#f9f8f3] p-5 dark:border-white/15 dark:bg-[#17352a]">
						<p className="m-0 text-center text-sm text-muted-foreground">
							No active providers found with current filters.
						</p>
					</section>
				) : null}
			</section>
		</main>)
}
