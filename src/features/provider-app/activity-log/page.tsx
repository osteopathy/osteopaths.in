import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";
import { useProviderServiceParam } from "../use-provider-service-param";
import { getActivityLogFn } from "./functions";

const timeFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

export function ActivityLogPage() {
	const service = useProviderServiceParam();
	const { data, isLoading, error, refetch } = useQuery({
		queryKey: ["provider-app", "activity-log", service],
		queryFn: () => getActivityLogFn({ data: { service } }),
	});

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<Link to="/$service/settings" params={{ service }} className="text-sm font-semibold underline underline-offset-4">
					Back to Settings
				</Link>
				<p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Insights</p>
				<h1 className="mt-1 text-xl font-semibold">Activity log</h1>
				<p className="mt-1 text-sm text-muted-foreground">Booking requests and changes to your Appointments, newest first.</p>

				{error ? <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-destructive" role="alert"><span>{error instanceof Error ? error.message : "Unable to load the Activity log."}</span><Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>Retry</Button></div> : null}
				{isLoading ? <p className="mt-4 text-sm text-muted-foreground" role="status" aria-live="polite">Loading activity...</p> : null}
				{data && data.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">Nothing yet. New booking requests and changes will appear here.</p> : null}
				{data?.length ? (
					<ul className="mt-4 divide-y divide-border">
						{data.map((entry) => (
							<li key={entry.id} className="py-3">
								<div className="flex items-start justify-between gap-3">
									<p className="text-sm font-semibold">{entry.title}</p>
									<time dateTime={new Date(entry.at).toISOString()} className="shrink-0 text-xs text-muted-foreground">
										{timeFormat.format(new Date(entry.at))}
									</time>
								</div>
								{entry.detail ? <p className="mt-1 text-sm text-muted-foreground">{entry.detail}</p> : null}
								{entry.kind === "reschedule" && entry.fromStartAt && entry.toStartAt ? (
									<p className="mt-1 text-sm text-muted-foreground">
										{timeFormat.format(new Date(entry.fromStartAt))} &rarr; {timeFormat.format(new Date(entry.toStartAt))}
									</p>
								) : null}
							</li>
						))}
					</ul>
				) : null}
			</section>
		</main>
	);
}
