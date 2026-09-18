import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { toast } from "#/components/ui/toast";
import {
	getRazorpayRouteConnectionStatusFn,
	optOutOfRazorpayRouteFn,
	startRazorpayRouteOnboardingFn,
} from "./razorpay-connection.functions";
import type { RazorpayRouteConnectionStatusResponse } from "./razorpay-connection.server";
import { useProviderServiceParam } from "../use-provider-service-param";

const queryKey = ["provider-app", "razorpay-route-connection"] as const;

function statusLabel(status: RazorpayRouteConnectionStatusResponse["status"]) {
	return status === "not_connected" ? "Not connected" : status[0]!.toUpperCase() + status.slice(1);
}

export function RazorpayRouteConnection() {
	const service = useProviderServiceParam();
	const queryClient = useQueryClient();
	const query = useQuery({
		queryKey,
		queryFn: () => getRazorpayRouteConnectionStatusFn({ data: { service } }) as Promise<RazorpayRouteConnectionStatusResponse>,
	});
	const start = useMutation({
		mutationFn: () => startRazorpayRouteOnboardingFn({ data: { service } }),
		onSuccess: (result) => toast.add({ title: result.reason, type: "info" }),
	});
	const optOut = useMutation({
		mutationFn: () => optOutOfRazorpayRouteFn({ data: { service } }),
		onSuccess: async () => {
			toast.add({ title: "Razorpay Route disconnected", type: "success" });
			await queryClient.invalidateQueries({ queryKey });
			await queryClient.invalidateQueries({ queryKey: ["provider-app", "profile-summary"] });
		},
	});

	if (query.isLoading) return <p className="mt-4 text-sm text-muted-foreground" role="status">Loading Razorpay connection...</p>;
	if (query.error) return <p className="mt-4 text-sm text-destructive" role="alert">Unable to load the Razorpay connection status.</p>;
	const connection = query.data;
	if (!connection) return null;

	return (
		<section className="mt-6 border-t border-border pt-4" aria-labelledby="razorpay-route-heading">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div>
					<p className="text-sm font-semibold" id="razorpay-route-heading">Razorpay Route connection</p>
					<p className="mt-1 text-sm text-muted-foreground">Connect Razorpay Route to collect before-session INR payments and settle the full amount to you.</p>
				</div>
				<Badge variant={connection.status === "active" ? "default" : "outline"}>{statusLabel(connection.status)}</Badge>
			</div>

			<div className="mt-3 rounded-lg border border-amber-300/50 bg-amber-50/60 p-3 text-sm text-amber-950 dark:bg-amber-950/20 dark:text-amber-100">
				<p className="font-semibold">Onboarding is currently unavailable</p>
				<p className="mt-1">The approved Razorpay Linked Account onboarding/OAuth contract is not configured, so activation cannot be started here. This screen never treats a button click as activation.</p>
			</div>
			<p className="mt-3 text-sm text-muted-foreground">Activation is server-authoritative. Until the connection is active, new payment handoff uses WhatsApp fallback.</p>
			<p className="mt-1 text-xs text-muted-foreground">Environment: {connection.environment}. No KYC or bank details are collected or stored by this app.</p>

			{connection.lastError ? <p className="mt-2 text-sm text-destructive">Last connection error: {connection.lastError}</p> : null}
			<div className="mt-4 flex flex-wrap gap-2">
				<Button type="button" variant="outline" disabled={start.isPending || !connection.onboardingAvailable} onClick={() => start.mutate()}>
					{start.isPending ? "Checking..." : "Start Razorpay onboarding"}
				</Button>
				{connection.status !== "not_connected" ? <Button type="button" variant="ghost" disabled={optOut.isPending} onClick={() => optOut.mutate()}>{optOut.isPending ? "Disconnecting..." : "Opt out and use WhatsApp"}</Button> : null}
			</div>
			{optOut.error ? <p className="mt-2 text-sm text-destructive" role="alert">{optOut.error instanceof Error ? optOut.error.message : "Unable to opt out."}</p> : null}
		</section>
	);
}
