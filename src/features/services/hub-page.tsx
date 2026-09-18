import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { visibleServicesQueryOptions } from "./directory.query-options"

/**
 * The site's neutral `/` landing page: lists every Service currently
 * visible to clients (`active`/`retired`) and links out to each one's own
 * `/$service` directory. This page never previews or embeds any Service's
 * own provider listings, filters, or pagination — it only lists Services
 * and links to them, keeping every Service on identical footing.
 */
export function ServiceHubPage() {
	const { data, isLoading, error } = useQuery(visibleServicesQueryOptions())
	const services = data ?? []

	return (
		<main className="min-h-screen overflow-hidden bg-[#f5f7ef] text-[#193b35] dark:bg-[#10231d] dark:text-[#eef3e8]">
			<div className="mx-auto max-w-6xl px-4 py-5 sm:px-8 sm:py-8">
				<section className="grid gap-8 py-10 lg:py-16">
					<p className="mb-5 inline-flex w-fit rounded-full bg-[#d9e879] px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-[#193b35]">A clearer way into care</p>
					<h1 className="max-w-3xl font-[Georgia,serif] text-5xl leading-[0.95] tracking-[-0.04em] sm:text-7xl">Find the right <em className="text-[#2f8068]">care</em> for you.</h1>
					<p className="max-w-xl text-lg leading-8 text-[#4f6d63] dark:text-[#b9d0c5] sm:text-xl">Browse every service on the platform, then step into the directory that fits what you're looking for.</p>
				</section>

				<section className="pb-16">
					{isLoading ? <p className="text-sm text-[#4f6d63] dark:text-[#b9d0c5]">Loading services...</p> : null}
					{error ? <p className="text-sm text-[#a34f42] dark:text-[#f0aa9b]">{error instanceof Error ? error.message : "Unable to load services"}</p> : null}

					{!isLoading && !error && services.length === 0 ? (
						<section className="border-l-4 border-[#d9e879] bg-[#edf3c9] p-5 dark:bg-[#2a4037]">
							<p className="m-0 text-sm text-[#193b35] dark:text-[#eef3e8]">No services are available right now.</p>
						</section>
					) : null}

					<section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
						{services.map((service) => (
							<article key={service.id} className="group flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-[#193b35]/20 bg-[#193b35] p-6 text-[#f5f7ef] transition-shadow hover:shadow-[8px_8px_0_#d9e879] sm:p-7">
								<div>
									<h2 className="font-[Georgia,serif] text-2xl leading-tight">{service.name}</h2>
									<p className="mt-3 text-sm leading-relaxed text-[#b9d0c5]">{service.description}</p>
								</div>
								<Link
									to="/$service"
									params={{ service: service.slug }}
									className="mt-6 inline-flex items-center gap-2 text-base font-bold text-[#f5f7ef] no-underline transition-all group-hover:gap-3"
								>
									Browse directory <span aria-hidden="true">↗</span>
								</Link>
							</article>
						))}
					</section>
				</section>
			</div>
		</main>
	)
}
