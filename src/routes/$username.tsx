import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getOsteopathProfileByUsernameFn } from "#/features/osteopathy/directory.functions";
import type { OsteopathProfileResponse } from "#/features/osteopathy/types";

export const Route = createFileRoute("/$username")({
	component: ProviderProfilePage
});

function ProviderProfilePage() {
	const { username } = Route.useParams();
	const getProfile = useServerFn(getOsteopathProfileByUsernameFn);
	const {
		data,
		isLoading: loading,
		error
	} = useQuery<OsteopathProfileResponse>({
		queryKey: ["osteopaths", "profile", username],
		queryFn: () => getProfile({ data: { username } })
	});

	if (loading) {
		return (
			<main className="page-wrap px-4 pb-12 pt-10">
				<p className="text-sm text-(--sea-ink-soft)">Loading profile...</p>
			</main>
		);
	}

	if (error || !data) {
		return (
			<main className="page-wrap px-4 pb-12 pt-10">
				<p className="text-sm text-red-700">{error instanceof Error ? error.message : "Unable to load"}</p>
				<Link to={("/search" as any)} className="mt-3 inline-block text-sm font-semibold text-(--sea-ink) underline">
					Back to search
				</Link>
			</main>
		);
	}

	const location = [data.provider.street, data.provider.city, data.provider.state, data.provider.country]
		.filter(Boolean)
		.join(", ");

	return (
		<main className="page-wrap px-4 pb-12 pt-10">
			<section className="island-shell rounded-2xl p-6 sm:p-8">
				<p className="island-kicker mb-2">Osteopath Profile</p>
				<h1 className="mt-0 text-2xl font-semibold text-(--sea-ink) sm:text-3xl">
					@{data.provider.username}
				</h1>
				<p className="text-sm text-(--sea-ink-soft)">{data.provider.placeName || "Independent Practice"}</p>
				{location ? <p className="text-sm text-(--sea-ink-soft)">{location}</p> : null}
				{data.provider.description ? (
					<p className="mt-3 text-sm text-(--sea-ink-soft)">{data.provider.description}</p>
				) : null}
				<div className="mt-4 flex flex-wrap gap-2 text-xs text-(--sea-ink-soft)">
					{data.provider.yearsOfExperience ? (
						<span className="rounded-full bg-(--surface-2) px-3 py-1">
							{data.provider.yearsOfExperience} years experience
						</span>
					) : null}
					{data.provider.rating ? (
						<span className="rounded-full bg-(--surface-2) px-3 py-1">
							Rating {data.provider.rating.toFixed(1)}
						</span>
					) : null}
					{data.provider.opensAt && data.provider.closesAt ? (
						<span className="rounded-full bg-(--surface-2) px-3 py-1">
							{data.provider.opensAt} - {data.provider.closesAt}
						</span>
					) : null}
				</div>

				<div className="mt-4 flex flex-wrap gap-3 text-sm">
					{data.provider.bookingLink ? (
						<a href={data.provider.bookingLink} className="font-semibold text-(--sea-ink) underline" target="_blank" rel="noreferrer">
							Book now
						</a>
					) : null}
					{data.provider.googleMapLink ? (
						<a href={data.provider.googleMapLink} className="font-semibold text-(--sea-ink) underline" target="_blank" rel="noreferrer">
							Open map
						</a>
					) : null}
				</div>
			</section>

			<section className="mt-5 grid gap-5 lg:grid-cols-3">
				<div className="island-shell rounded-2xl p-5 lg:col-span-2">
					<h2 className="mt-0 text-lg font-semibold text-(--sea-ink)">Offerings</h2>
					{data.offerings.length === 0 ? (
						<p className="text-sm text-(--sea-ink-soft)">No offerings added yet.</p>
					) : (
						<ul className="m-0 space-y-3 p-0">
							{data.offerings.map((offering) => (
								<li key={offering.id} className="list-none rounded-xl bg-(--surface-2) p-3">
									<p className="m-0 text-sm font-semibold text-(--sea-ink)">{offering.name}</p>
									<p className="m-0 text-xs text-(--sea-ink-soft)">
										{offering.durationMinutes} min • {offering.currency} {offering.price}
									</p>
									{offering.description ? (
										<p className="mt-1 text-xs text-(--sea-ink-soft)">{offering.description}</p>
									) : null}
								</li>
							))}
						</ul>
					)}
				</div>

				<div className="space-y-5">
					<div className="island-shell rounded-2xl p-5">
						<h2 className="mt-0 text-lg font-semibold text-(--sea-ink)">Credentials</h2>
						{data.credentials.length === 0 ? (
							<p className="text-sm text-(--sea-ink-soft)">No public credentials.</p>
						) : (
							<ul className="m-0 space-y-2 p-0">
								{data.credentials.map((credential) => (
									<li key={credential.id} className="list-none text-sm text-(--sea-ink-soft)">
										<p className="m-0 font-medium text-(--sea-ink)">{credential.title}</p>
										<p className="m-0 text-xs">{credential.issuerName}</p>
									</li>
								))}
							</ul>
						)}
					</div>

					<div className="island-shell rounded-2xl p-5">
						<h2 className="mt-0 text-lg font-semibold text-(--sea-ink)">Testimonials</h2>
						{data.testimonials.length === 0 ? (
							<p className="text-sm text-(--sea-ink-soft)">No testimonials yet.</p>
						) : (
							<ul className="m-0 space-y-2 p-0">
								{data.testimonials.map((testimonial) => (
									<li key={testimonial.id} className="list-none rounded-xl bg-(--surface-2) p-3">
										<p className="m-0 text-xs font-semibold text-(--sea-ink)">{testimonial.patientName}</p>
										<p className="m-0 text-xs text-(--sea-ink-soft)">
											{testimonial.kind === "video"
												? testimonial.videoUrl || "Video testimonial"
												: testimonial.message || "Written testimonial"}
										</p>
									</li>
								))}
							</ul>
						)}
					</div>
				</div>
			</section>
		</main>
	);
}
