import { Link } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";
import { Badge } from "#/components/ui/badge";
import type { PaymentRecord } from "./server";
import { useProviderServiceParam } from "../use-provider-service-param";

function money(payment: PaymentRecord) {
	return new Intl.NumberFormat("en-IN", { style: "currency", currency: payment.currency }).format(payment.amount);
}

function date(value: Date | null) {
	return value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";
}

export function PaymentDetail({ payment }: { payment: PaymentRecord }) {
	const service = useProviderServiceParam();
	return (
		<div className="mt-3 space-y-3 border-t border-border pt-3" data-testid="payment-detail">
			<div className="grid gap-3 text-sm sm:grid-cols-2">
				<div><dt className="text-muted-foreground">Payment</dt><dd className="font-medium">{money(payment)}</dd></div>
				<div><dt className="text-muted-foreground">Appointment status</dt><dd className="capitalize">{payment.appointmentStatus}</dd></div>
				<div><dt className="text-muted-foreground">Created</dt><dd>{date(payment.createdAt)}</dd></div>
				<div><dt className="text-muted-foreground">Captured</dt><dd>{date(payment.capturedAt)}</dd></div>
				<div><dt className="text-muted-foreground">Gateway reference</dt><dd className="break-all">{payment.providerReference ?? "Not available"}</dd></div>
			</div>
			<div className="rounded-lg border border-border bg-muted/30 p-3 text-sm">
				<div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">Route v1 actions</span><Badge variant="outline">Read-only reconciliation</Badge></div>
				<p className="mt-1 text-muted-foreground">Financial status is reconciled from Razorpay. Browser-side payment, refund, transfer retry, and manual mark-paid actions are not available here.</p>
				<div className="mt-3 flex flex-wrap gap-2">
					<Button type="button" size="sm" variant="outline" disabled title="Gateway action is not wired yet">Request full refund (pending)</Button>
					<Button type="button" size="sm" variant="outline" disabled title="Gateway action is not wired yet">Retry transfer (pending)</Button>
				</div>
			</div>
			{payment.clientId ? <Link className="text-sm font-semibold underline underline-offset-4" to="/$service/clients/$clientId" params={{ service, clientId: payment.clientId }}>Open client profile</Link> : null}
		</div>
	);
}
