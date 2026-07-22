import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { getOsteopathDirectoryFn } from "#/features/osteopathy/directory.functions";
import type { OsteopathDirectoryItem } from "#/features/osteopathy/types";
import { fetchCities, fetchCountries, fetchStates } from "#/lib/geo";
import type { SelectItem } from "#/components/form/config";

export const Route = createFileRoute("/search")({
	component: SearchPage
});

function SearchPage() {
	const [query, setQuery] = useState("");
	const [country, setCountry] = useState("");
	const [state, setState] = useState("");
	const [city, setCity] = useState("");
	const [countryOptions, setCountryOptions] = useState<SelectItem[]>([]);
	const [stateOptions, setStateOptions] = useState<SelectItem[]>([]);
	const [cityOptions, setCityOptions] = useState<SelectItem[]>([]);
	const [isGeoLoading, setIsGeoLoading] = useState(false);
	const getDirectory = useServerFn(getOsteopathDirectoryFn);

	useEffect(() => {
		let cancelled = false;
		setIsGeoLoading(true);

		void fetchCountries()
			.then((items) => {
				if (!cancelled) {
					setCountryOptions(items);
				}
			})
			.finally(() => {
				if (!cancelled) {
					setIsGeoLoading(false);
				}
			});

		return () => {
			cancelled = true;
		};
	}, []);

	useEffect(() => {
		if (!country) {
			setStateOptions([]);
			setState("");
			setCityOptions([]);
			setCity("");
			return;
		}

		let cancelled = false;
		setIsGeoLoading(true);
		setState("");
		setCityOptions([]);
		setCity("");

		void fetchStates(country)
			.then((items) => {
				if (!cancelled) {
					setStateOptions(items);
				}
			})
			.finally(() => {
				if (!cancelled) {
					setIsGeoLoading(false);
				}
			});

		return () => {
			cancelled = true;
		};
	}, [country]);

	useEffect(() => {
		if (!country || !state) {
			setCityOptions([]);
			setCity("");
			return;
		}

		let cancelled = false;
		setIsGeoLoading(true);
		setCity("");

		void fetchCities(country, state)
			.then((items) => {
				if (!cancelled) {
					setCityOptions(items);
				}
			})
			.finally(() => {
				if (!cancelled) {
					setIsGeoLoading(false);
				}
			});

		return () => {
			cancelled = true;
		};
	}, [country, state]);

	const filters = useMemo(() => {
		return {
			q: query.trim() || undefined,
			country: country.trim() || undefined,
			state: state.trim() || undefined,
			city: city.trim() || undefined
		};
	}, [query, country, state, city]);

	const {
		data,
		isLoading: loading,
		error
	} = useQuery({
		queryKey: ["osteopaths", "directory", filters],
		queryFn: () => getDirectory({ data: filters })
	});

	const providers = (data?.providers || []) as OsteopathDirectoryItem[];

	return (
		<main className="page-wrap px-4 pb-12 pt-10">
			<section className="island-shell mx-auto max-w-6xl rounded-2xl p-6 sm:p-8">
				<p className="island-kicker mb-2">Directory</p>
				<h1 className="mt-0 text-2xl font-semibold text-foreground sm:text-3xl">
					Find an osteopath
				</h1>
				<p className="text-sm text-muted-foreground">
					Search by name, username, clinic, and location.
				</p>

				<div className="mt-3 flex flex-wrap items-center gap-4">
					<Link to="/onboarding/osteopath" className="text-sm font-semibold text-foreground underline">
						Apply as osteopath
					</Link>
					<Link to="/onboarding/status" className="text-sm font-semibold text-foreground underline">
						Check onboarding status
					</Link>
				</div>

				<div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<input
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder="Search name, username or clinic"
						className="w-full rounded-xl border border-border bg-white px-3 py-2"
					/>
					<select
						value={country}
						onChange={(event) => setCountry(event.target.value)}
						className="w-full rounded-xl border border-border bg-white px-3 py-2"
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
						className="w-full rounded-xl border border-border bg-white px-3 py-2 disabled:cursor-not-allowed disabled:opacity-60"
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
						className="w-full rounded-xl border border-border bg-white px-3 py-2 disabled:cursor-not-allowed disabled:opacity-60"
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
					<p className="mt-2 text-xs text-muted-foreground">Loading location options...</p>
				) : null}
			</section>

			{loading ? <p className="mt-4 text-sm text-muted-foreground">Loading providers...</p> : null}
			{error ? (
				<p className="mt-4 text-sm text-red-700">
					{error instanceof Error ? error.message : "Unable to load providers"}
				</p>
			) : null}

			<section className="mx-auto mt-5 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{providers.map((provider) => (
					<article key={provider.id} className="island-shell rounded-2xl p-5">
						<h2 className="m-0 text-lg font-semibold text-foreground">
							<Link to="/$username" params={{ username: provider.username }} className="underline">
								@{provider.username}
							</Link>
						</h2>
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
				<section className="island-shell mx-auto mt-5 max-w-6xl rounded-2xl p-5">
					<p className="m-0 text-sm text-muted-foreground">
						No active providers found with current filters.
					</p>
				</section>
			) : null}
		</main>
	);
}
