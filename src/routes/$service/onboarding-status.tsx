import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getOnboardingStatusFn } from "#/features/osteopathy/onboarding.functions";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/$service/onboarding-status")({
	component: OnboardingStatusPage
});

function OnboardingStatusPage() {
	const { service } = Route.useParams();
	const { data: session, isPending: sessionLoading } = authClient.useSession();
	const getStatus = useServerFn(getOnboardingStatusFn);
	const {
		data,
		isLoading: loading,
		error
	} = useQuery({
		queryKey: ["onboarding", "status", service],
		queryFn: () => getStatus({ data: { service } }),
		enabled: Boolean(session?.user)
	});

	const showSignedOutState = !sessionLoading && !session?.user;

	return (
		<main className="page-wrap px-4 pb-12 pt-10">
			<section className="island-shell mx-auto max-w-2xl rounded-2xl p-6 sm:p-8">
				<p className="island-kicker mb-2">Onboarding Status</p>
				<h1 className="mt-0 text-2xl font-semibold text-foreground sm:text-3xl">
					Your osteopath application
				</h1>

				{sessionLoading ? <p className="text-sm text-muted-foreground">Loading...</p> : null}

				{showSignedOutState ? (
					<div className="mt-4 rounded-xl border border-border bg-white p-4">
						<p className="m-0 text-sm text-muted-foreground">
							Sign in to view your onboarding application status.
						</p>
						<div className="mt-3 flex flex-wrap items-center gap-4">
							<Link to="/sign-in" className="text-sm font-semibold text-foreground underline">
								Sign in
							</Link>
							<Link to="/$service/onboarding" params={{ service }} className="text-sm font-semibold text-foreground underline">
								Start onboarding
							</Link>
						</div>
					</div>
				) : null}

				{loading ? <p className="text-sm text-muted-foreground">Loading...</p> : null}

				{error ? (
					<div className="mt-4 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
						{error instanceof Error ? error.message : "Unable to load onboarding status."}
					</div>
				) : null}

				{!showSignedOutState && !loading && !error && data && !data.hasApplication ? (
					<div className="mt-4 rounded-xl border border-border bg-white p-4">
						<p className="m-0 text-sm text-muted-foreground">
							No application found yet.
						</p>
						<Link to="/$service/onboarding" params={{ service }} className="mt-3 inline-block text-sm font-semibold text-foreground underline">
							Start application
						</Link>
					</div>
				) : null}

				{!showSignedOutState && !loading && !error && data?.application ? (
					<div className="mt-4 rounded-xl border border-border bg-white p-4">
						<p className="mb-2 text-sm text-muted-foreground">Current status</p>
						<p className="m-0 text-lg font-semibold capitalize text-foreground">
							{data.application.status.replace("-", " ")}
						</p>
						<p className="mt-2 text-xs text-muted-foreground">
							Applied on {new Date(data.application.createdAt).toLocaleString()}
						</p>
						{data.application.reviewedAt ? (
							<p className="mt-1 text-xs text-muted-foreground">
								Reviewed on {new Date(data.application.reviewedAt).toLocaleString()}
							</p>
						) : null}
						{data.application.reviewNotes ? (
							<p className="mt-3 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
								{data.application.reviewNotes}
							</p>
						) : null}
						{data.serviceProvider ? (
							<div className="mt-4 flex flex-wrap items-center gap-4">
								<Link to="/$service/dashboard" params={{ service }} className="text-sm font-semibold text-foreground underline">
									Manage my profile
								</Link>
								<Link to="/$service" params={{ service: data.serviceProvider.username }} className="text-sm font-semibold text-foreground underline">
									View my public profile
								</Link>
							</div>
						) : null}
					</div>
				) : null}

				<div className="mt-6">
					<Link to="/" className="text-sm font-semibold text-foreground underline">
						Go to osteopath directory
					</Link>
				</div>
			</section>
		</main>
	);
}
