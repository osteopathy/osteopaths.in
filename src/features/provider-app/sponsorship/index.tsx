import { Link } from "@tanstack/react-router";
import { buttonVariants } from "#/components/ui/button";
import { useProviderServiceParam } from "../use-provider-service-param";

const DONATION_URL = import.meta.env.VITE_SPONSORSHIP_DONATION_URL?.trim() || null;

export function SponsorshipPage() {
	const service = useProviderServiceParam();
	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<Link to="/$service/settings" params={{ service }} className="text-sm font-semibold underline underline-offset-4">
					Back to Settings
				</Link>
				<p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Support</p>
				<h1 className="mt-1 text-xl font-semibold">Sponsor the platform</h1>
				<p className="mt-1 text-sm text-muted-foreground">
					Contribute any amount you like to help keep the platform running and growing for osteopaths and their Clients.
				</p>

				<ul className="mt-5 space-y-2 rounded-xl border border-border p-3 text-sm">
					<li>
						<span className="font-semibold">One-time contribution.</span>{" "}
						<span className="text-muted-foreground">No subscription and nothing recurring.</span>
					</li>
					<li>
						<span className="font-semibold">Any amount.</span>{" "}
						<span className="text-muted-foreground">You choose what to give on the donation page.</span>
					</li>
					<li>
						<span className="font-semibold">Optional.</span>{" "}
						<span className="text-muted-foreground">Every feature stays available whether or not you contribute.</span>
					</li>
				</ul>

				<div className="mt-5">
					{DONATION_URL ? (
						<a
							href={DONATION_URL}
							target="_blank"
							rel="noopener noreferrer"
							className={buttonVariants({ size: "lg", className: "w-full" })}
						>
							Contribute now
						</a>
					) : (
						<p className="rounded-xl border border-dashed border-border p-3 text-sm text-muted-foreground">
							Contributions are not open yet. Please check back soon.
						</p>
					)}
				</div>
			</section>
		</main>
	);
}
