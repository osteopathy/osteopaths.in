import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { authClient } from "#/lib/auth-client";
import Form from "#/components/form";
import type { DateRangeValue } from "#/components/form/config";
import { Button } from "#/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "#/components/ui/select";
import { Badge } from "#/components/ui/badge";
import { PaymentDetail } from "./payment-detail";
import { RazorpayRouteConnection } from "./razorpay-connection";
import { usePayments, type PaymentStatus } from "./use-payments";
import { useProviderServiceParam } from "../use-provider-service-param";
import { formatDateTimeInZone } from "../format-in-zone";
import { useProviderTimezone } from "../use-provider-timezone";

const filterFields = { dateRange: { type: "date-range", label: "Date range" } } as const;
const statuses: Array<{ value: PaymentStatus | "all"; label: string }> = [
	{ value: "all", label: "All statuses" }, { value: "pending", label: "Pending" }, { value: "captured", label: "Captured" }, { value: "failed", label: "Failed" }, { value: "refunded", label: "Refunded" },
];

function formatMoney(amount: number, currency: string) { return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(amount); }
function day(value?: Date) { return value ? `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}` : undefined; }

export function PaymentsPage() {
	const providerTimezone = useProviderTimezone();
	const formatDate = (value: Date | number | string) => formatDateTimeInZone(value, providerTimezone);
	const service = useProviderServiceParam();
	const { data: session } = authClient.useSession();
	const [dateRange, setDateRange] = useState<DateRangeValue>({});
	const [status, setStatus] = useState<PaymentStatus | "all">("all");
	const [search, setSearch] = useState("");
	const [openPaymentId, setOpenPaymentId] = useState<string | null>(null);
	const filters = useMemo(() => ({ from: day(dateRange.from), to: day(dateRange.to), status: status === "all" ? undefined : status, search: search.trim() || undefined }), [dateRange, search, status]);
	const { payments, isLoading, isRefreshing, error, retry } = usePayments(service, Boolean(session?.user), filters);

	if (!session?.user) return <main className="rounded-2xl border border-border bg-card p-4"><h1 className="text-lg font-semibold">Payments</h1><p className="mt-1 text-sm text-muted-foreground">Please sign in to view payments.</p></main>;
	return <main className="space-y-4">
		<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
			<div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Payments</p><h1 className="mt-1 text-xl font-semibold">Payment workspace</h1></div><div className="flex items-center gap-2"><Link to="/$service/settings" params={{ service }} hash="payment-settings" className="rounded-full border border-border px-3 py-2 text-sm font-semibold hover:bg-muted">Edit payment settings</Link><Badge variant="outline">Route v1</Badge></div></div>
			<p className="mt-1 text-sm text-muted-foreground">Provider-owned payment records linked to appointments and clients.</p>
			<div className="mt-4 grid gap-3 sm:grid-cols-4"><label className="space-y-1 text-sm font-medium">Search by Client name<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="e.g. Asha Rao" className="mt-1 flex h-10 w-full rounded-md border border-border bg-background px-3 text-sm font-normal outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring" /></label><Form fields={filterFields} onSubmit={() => undefined} onValuesChange={(values) => setDateRange((values.dateRange as DateRangeValue | undefined) ?? {})}>{(Render) => <Render path="dateRange" />}</Form><label className="space-y-1 text-sm font-medium">Status<Select value={status} onValueChange={(value) => setStatus(value as PaymentStatus | "all")}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{statuses.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select></label></div>
		</section>
		<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
			<div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm"><p className="font-semibold">What Route v1 includes</p><p className="mt-1 text-muted-foreground">Before-session INR collection through Razorpay Checkout and full gross transfer to the provider after verified capture.</p><p className="mt-1 text-muted-foreground">No coupons, platform commission, partial refunds, manual mark-paid, arbitrary transfer retries, or after-session online payment.</p></div>
			{error ? <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert"><span>{error instanceof Error ? error.message : "Unable to load payments."}</span><Button type="button" size="sm" variant="outline" onClick={() => void retry()}>Retry</Button></div> : null}
			{isRefreshing ? <p className="mt-3 text-xs text-muted-foreground" role="status">Updating results...</p> : null}{isLoading ? <p className="mt-3 text-sm text-muted-foreground" role="status">Loading payments...</p> : null}
			{payments.length ? <ul className="mt-3 space-y-3">{payments.map((payment) => <li key={payment.id} className="rounded-xl border border-border bg-background p-3"><button type="button" className="block min-h-11 w-full text-left" aria-expanded={openPaymentId === payment.id} onClick={() => setOpenPaymentId(openPaymentId === payment.id ? null : payment.id)}><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{payment.clientName}</p><p className="text-sm text-muted-foreground">{payment.offeringName ?? "Appointment"} · {formatDate(payment.appointmentStartAt)}</p><p className="text-sm text-muted-foreground">{payment.clientEmail || payment.clientPhone}</p></div><div className="text-right"><p className="font-semibold">{formatMoney(payment.amount, payment.currency)}</p><Badge variant={payment.status === "captured" ? "default" : payment.status === "failed" ? "destructive" : "outline"}>{payment.status}</Badge></div></div></button>{openPaymentId === payment.id ? <PaymentDetail payment={payment} /> : null}</li>)}</ul> : !isLoading && !error ? <p className="mt-3 text-sm text-muted-foreground">No payments match the current filters.</p> : null}
			<div className="mt-4 rounded-lg border border-border bg-muted/20 p-3 text-sm"><p className="font-semibold">Invoices</p><p className="mt-1 text-muted-foreground">Invoice records are reserved for captured Payments. Invoice generation and download will be enabled with the invoicing rollout.</p></div><RazorpayRouteConnection />
		</section>
	</main>;
}

export type { PaymentStatus } from "./server";
