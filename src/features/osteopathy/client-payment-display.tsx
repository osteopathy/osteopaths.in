import { useState } from "react";
import { Button } from "#/components/ui/button";
import { calculateCouponDiscount, type CouponDiscount } from "#/features/osteopathy/payment-domain";

type PaymentStatus = "not_required" | "pending" | "completed" | "failed" | "refunded";
type PaymentTiming = "before_session" | "after_session";

type ClientPaymentDisplayProps = {
	amount: number;
	currency: string;
	paymentStatus: PaymentStatus;
	paymentTiming: PaymentTiming;
	providerConnected: boolean;
	paymentCollectionEnabled: boolean;
	couponCode?: string | null;
	couponDiscount?: number;
	onPay?: () => void;
	onApplyCoupon?: (code: string) => void;
	onRemoveCoupon?: () => void;
};

function formatCurrency(amount: number, currency: string): string {
	return `${currency === "INR" ? "₹" : currency}${amount.toFixed(2)}`;
}

export function ClientPaymentDisplay({
	amount,
	currency,
	paymentStatus,
	paymentTiming,
	providerConnected,
	paymentCollectionEnabled,
	couponCode,
	couponDiscount = 0,
	onPay,
	onApplyCoupon,
	onRemoveCoupon,
}: ClientPaymentDisplayProps) {
	const [couponInput, setCouponInput] = useState("");
	const [couponError, setCouponError] = useState<string | null>(null);
	const finalAmount = Math.max(0, amount - couponDiscount);
	const isCollectionAvailable = providerConnected && paymentCollectionEnabled;

	if (paymentStatus === "refunded") {
		return (
			<div className="rounded-lg border border-green-200 bg-green-50 p-4">
				<p className="text-sm font-medium text-green-800">Payment refunded</p>
				<p className="mt-1 text-sm text-green-700">Your payment of {formatCurrency(amount, currency)} has been refunded.</p>
			</div>
		);
	}

	if (paymentStatus === "completed") {
		return (
			<div className="rounded-lg border border-green-200 bg-green-50 p-4">
				<p className="text-sm font-medium text-green-800">Payment completed</p>
				<p className="mt-1 text-sm text-green-700">You paid {formatCurrency(finalAmount, currency)}{couponCode ? ` (coupon ${couponCode} applied)` : ""}</p>
			</div>
		);
	}

	if (paymentStatus === "failed") {
		return (
			<div className="rounded-lg border border-red-200 bg-red-50 p-4">
				<p className="text-sm font-medium text-red-800">Payment failed</p>
				<p className="mt-1 text-sm text-red-700">Please try again or contact the provider.</p>
				{onPay ? <Button className="mt-3" size="sm" onClick={onPay}>Retry payment</Button> : null}
			</div>
		);
	}

	if (paymentTiming === "after_session") {
		return (
			<div className="rounded-lg border border-border bg-card p-4">
				<p className="text-sm font-medium">Payment due after session</p>
				<p className="mt-1 text-sm text-muted-foreground">
					{isCollectionAvailable
						? `Pay ${formatCurrency(amount, currency)} after your appointment.`
						: "Payment will be arranged directly with the provider."}
				</p>
			</div>
		);
	}

	if (paymentTiming === "before_session" && !isCollectionAvailable) {
		return (
			<div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
				<p className="text-sm font-medium text-amber-800">Online payment unavailable</p>
				<p className="mt-1 text-sm text-amber-700">
					Please arrange payment directly with the provider. Amount: {formatCurrency(amount, currency)}.
				</p>
			</div>
		);
	}

	return (
		<div className="rounded-lg border border-border bg-card p-4 space-y-3">
			<div className="flex items-center justify-between">
				<p className="text-sm font-medium">Payment due now</p>
				<p className="text-sm font-semibold">{formatCurrency(finalAmount, currency)}</p>
			</div>

			{couponCode ? (
				<div className="flex items-center justify-between rounded-md bg-green-50 px-3 py-2 text-sm">
					<span className="text-green-700">Coupon {couponCode}: -{formatCurrency(couponDiscount, currency)}</span>
					{onRemoveCoupon ? (
						<button type="button" className="text-green-800 underline" onClick={onRemoveCoupon}>Remove</button>
					) : null}
				</div>
			) : onApplyCoupon ? (
				<div className="flex gap-2">
					<input
						type="text"
						placeholder="Coupon code"
						className="flex-1 rounded-md border border-border px-3 py-1.5 text-sm"
						value={couponInput}
						onChange={(e) => { setCouponInput(e.target.value); setCouponError(null); }}
					/>
					<Button
						type="button"
						size="sm"
						variant="outline"
						onClick={() => {
							const code = couponInput.trim().toUpperCase();
							if (!code) {
								setCouponError("Enter a coupon code");
								return;
							}
							onApplyCoupon(code);
						}}
					>
						Apply
					</Button>
				</div>
			) : null}

			{couponError ? <p className="text-xs text-destructive">{couponError}</p> : null}

			{onPay ? (
				<Button className="w-full" onClick={onPay}>
					Pay {formatCurrency(finalAmount, currency)}
				</Button>
			) : null}

			{paymentStatus === "pending" && !onPay ? (
				<p className="text-xs text-muted-foreground text-center">Payment processing...</p>
			) : null}
		</div>
	);
}
