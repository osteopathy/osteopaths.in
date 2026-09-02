import type { PublicBookingResult } from "./public-booking.server";

export type RazorpayCheckoutOrder = {
	publicKey: string;
	orderId: string;
	amount: number;
	currency: string;
};

type RazorpayCheckoutResponse = {
	razorpay_payment_id: string;
	razorpay_order_id: string;
	razorpay_signature: string;
};

type RazorpayCheckoutOptions = {
	key: string;
	order_id: string;
	amount: number;
	currency: string;
	handler: (response: RazorpayCheckoutResponse) => void | Promise<void>;
	modal?: { ondismiss: () => void };
};

type RazorpayCheckoutInstance = { open: () => void };
type RazorpayCheckoutConstructor = new (options: RazorpayCheckoutOptions) => RazorpayCheckoutInstance;

type RazorpayWindow = Window & { Razorpay?: RazorpayCheckoutConstructor };

let checkoutScript: Promise<RazorpayCheckoutConstructor> | null = null;

/** Loads Razorpay only in a browser and shares one in-flight script load. */
export function loadRazorpayCheckout(): Promise<RazorpayCheckoutConstructor> {
	if (typeof window === "undefined" || typeof document === "undefined") {
		return Promise.reject(new Error("Razorpay Checkout is only available in a browser."));
	}

	const razorpayWindow = window as RazorpayWindow;
	if (razorpayWindow.Razorpay) return Promise.resolve(razorpayWindow.Razorpay);
	if (checkoutScript) return checkoutScript;

	checkoutScript = new Promise((resolve, reject) => {
		const existing = document.querySelector<HTMLScriptElement>('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
		const script = existing ?? document.createElement("script");
		const onLoad = () => {
			if (razorpayWindow.Razorpay) resolve(razorpayWindow.Razorpay);
			else reject(new Error("Razorpay Checkout loaded without its browser API."));
		};
		const onError = () => reject(new Error("Unable to load Razorpay Checkout."));
		script.addEventListener("load", onLoad, { once: true });
		script.addEventListener("error", onError, { once: true });
		if (!existing) {
			script.src = "https://checkout.razorpay.com/v1/checkout.js";
			script.async = true;
			document.head.appendChild(script);
		}
	});

	return checkoutScript.catch((error: unknown) => {
		checkoutScript = null;
		throw error;
	});
}

/**
 * Public bookings may pay only with a server-issued bearer capability. The
 * appointment row itself is intentionally not a payment credential.
 */
export type PublicBookingPaymentState = {
	kind: "enabled" | "disabled";
	reason?: "missing_public_capability" | "not_eligible";
	message: string;
	capability?: string;
};

export function resolvePublicBookingPaymentState(result: PublicBookingResult | null): PublicBookingPaymentState {
	if (!result?.appointment) {
		return {
			kind: "disabled",
			reason: "missing_public_capability",
			message: "Online payment is not available from this booking confirmation yet. Please contact the practice to arrange payment.",
		};
	}

	if (result.paymentCapability && result.appointment.paymentStatus === "pending" && result.appointment.paymentTiming === "before_session") {
		return {
			kind: "enabled",
			message: "Pay securely through Razorpay before your session.",
			capability: result.paymentCapability,
		};
	}

	return {
		kind: "disabled",
		reason: "missing_public_capability",
		message: "Online payment is not available from this public booking yet. Please contact the practice to arrange payment.",
	};
}
