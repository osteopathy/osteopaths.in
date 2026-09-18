import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import Form from "#/components/form";
import type { DateRangeValue } from "#/components/form/config";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "#/components/ui/chart";
import { getProviderAnalyticsFn } from "./functions";
import type { AnalyticsMetric, ProviderAnalytics } from "./types";
import { analyticsQueryOptions } from "../query-options";
import { useProviderServiceParam } from "../use-provider-service-param";

const analyticsFilterFields = { dateRange: { type: "date-range", label: "Date range" } } as const;

function formatDate(value?: Date) {
	if (!value) return undefined;
	return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
}

function MetricStatus({ metric }: { metric: AnalyticsMetric }) {
	return metric.status === "ok" ? <>{metric.value}</> : <span className="text-destructive">Unavailable</span>;
}

function BookingBarChart({ trend }: { trend: Array<{ label: string; value: number }> }) {
	return (
		<ChartContainer className="min-h-48 w-full" config={{ bookings: { label: "Bookings", color: "var(--color-primary)" } }}>
			<BarChart accessibilityLayer data={trend.map((item) => ({ week: item.label, bookings: item.value }))} margin={{ left: 0, right: 0, top: 8, bottom: 0 }}>
				<CartesianGrid vertical={false} />
				<XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
				<ChartTooltip cursor={false} content={<ChartTooltipContent />} />
				<Bar dataKey="bookings" fill="var(--color-primary)" radius={6} />
			</BarChart>
		</ChartContainer>
	);
}

export function AnalyticsPage() {
	const service = useProviderServiceParam();
	const [dateRange, setDateRange] = useState<DateRangeValue>({});
	const [submittedRange, setSubmittedRange] = useState({ from: "2026-07-01", to: "2026-07-31" });
	const loadAnalytics = useServerFn(getProviderAnalyticsFn);
	const query = useQuery(analyticsQueryOptions(service, submittedRange, loadAnalytics));
	const submitRange = () => {
		const from = formatDate(dateRange.from);
		const to = formatDate(dateRange.to);
		if (from && to) setSubmittedRange({ from, to });
	};
	const data = query.data as ProviderAnalytics | undefined;

	return (
		<main className="space-y-4">
			<header>
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Insights</p>
				<h1 className="mt-1 text-2xl font-semibold">Analytics report</h1>
			</header>
			<div className="flex flex-wrap items-end gap-2 rounded-2xl border border-border bg-card p-3">
				<Form fields={analyticsFilterFields} onSubmit={() => undefined} onValuesChange={(values) => setDateRange((values.dateRange as DateRangeValue | undefined) ?? {})}>
					{(Render) => <Render path="dateRange" />}
				</Form>
				<Button type="button" variant="outline" size="sm" onClick={() => { submitRange(); void query.refetch(); }}>Refresh</Button>
			</div>
			{query.error ? <div className="flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert"><span>{query.error instanceof Error ? query.error.message : "Unable to load analytics."}</span><Button type="button" size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button></div> : null}
			{query.isFetching && data ? <p className="text-xs text-muted-foreground" aria-live="polite">Updating results...</p> : null}
			{query.isLoading ? <p role="status" className="text-sm text-muted-foreground">Loading analytics...</p> : null}
			<Card>
				<CardHeader><CardTitle>Metric detail</CardTitle><CardDescription>{data ? `${data.range.from} to ${data.range.to} · ${data.range.timezone}` : "Provider-local dates, no comparison period."}</CardDescription></CardHeader>
				<CardContent>
					<table className="w-full text-left text-sm">
						<thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="pb-3 font-medium">Metric</th><th className="pb-3 text-right font-medium">Count</th></tr></thead>
						<tbody>{data ? Object.entries(data.metrics).map(([key, metric]) => <tr key={key} className="border-b border-border last:border-0"><td className="py-4 font-medium">{key.replace(/[A-Z]/g, (letter) => ` ${letter}`).replace(/^./, (letter) => letter.toUpperCase())}</td><td className="py-4 text-right text-xl font-semibold"><MetricStatus metric={metric} /></td></tr>) : <tr><td colSpan={2} className="py-8 text-center text-sm text-muted-foreground">No analytics data yet.</td></tr>}</tbody>
					</table>
				</CardContent>
			</Card>
			<Card>
				<CardHeader><CardTitle>Weekly bookings</CardTitle><CardDescription>Booking volume across the selected period.</CardDescription></CardHeader>
				<CardContent><BookingBarChart trend={data?.bookingTrend ?? []} /></CardContent>
			</Card>
		</main>
	);
}
