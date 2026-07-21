import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { getOsteopathDirectoryFn } from "#/features/osteopathy/directory.functions";
import type { OsteopathDirectoryItem } from "#/features/osteopathy/types";

export const Route = createFileRoute("/search")({
	component: SearchPage
});

function SearchPage() {
	const [query, setQuery] = useState("");
	const [city, setCity] = useState("");
	const getDirectory = useServerFn(getOsteopathDirectoryFn);

	const filters = useMemo(() => {
		return {
			q: query.trim() || undefined,
			city: city.trim() || undefined
		};
	}, [query, city]);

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
					Search by name, username, city, or clinic.
				</p>

				<div className="mt-3 flex flex-wrap items-center gap-4">
					<Link to="/onboarding/osteopath" className="text-sm font-semibold text-foreground underline">
						Apply as osteopath
					</Link>
					<Link to="/onboarding/status" className="text-sm font-semibold text-foreground underline">
						Check onboarding status
					</Link>
				</div>

				<div className="mt-4 grid gap-3 sm:grid-cols-2">
					<input
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder="Search name, username or clinic"
						className="w-full rounded-xl border border-border bg-white px-3 py-2"
					/>
					<input
						value={city}
						onChange={(e) => setCity(e.target.value)}
						placeholder="City"
						className="w-full rounded-xl border border-border bg-white px-3 py-2"
					/>
				</div>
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
