import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { createRazorpayRouteOrder, verifyRazorpayCheckout } from "./razorpay-route.server";

const appointmentIdSchema = z.object({ appointmentId: z.string().trim().min(1).max(100), capability: z.string().trim().min(1).max(300).optional() });
const checkoutSchema = z.object({
	appointmentId: z.string().trim().min(1).max(100),
	capability: z.string().trim().min(1).max(300).optional(),
	orderId: z.string().trim().min(1).max(100),
	paymentId: z.string().trim().min(1).max(100),
	signature: z.string().trim().regex(/^[0-9a-f]{64}$/i),
});

/**
 * Creates a server-priced INR Route Order. No amount, currency, status, or
 * provider data is accepted from the caller. The Checkout key is public and is
 * read on the server so clients never configure Checkout from guessed values.
 */
export const createRazorpayRouteOrderFn = createServerFn({ method: "POST" })
	.validator(appointmentIdSchema)
	.handler(async ({ data }) => {
		const publicKey = process.env.RAZORPAY_KEY_ID?.trim();
		if (!publicKey) throw new Error("Razorpay is not configured for Checkout.");
		return { ...(await createRazorpayRouteOrder(getRequest().headers, data.appointmentId, data.capability)), publicKey };
	});

/** Verifies Checkout's signature and independently confirms the captured Payment with Razorpay. */
export const verifyRazorpayCheckoutFn = createServerFn({ method: "POST" })
	.validator(checkoutSchema)
	.handler(({ data }) => verifyRazorpayCheckout(getRequest().headers, data.appointmentId, data.orderId, data.paymentId, data.signature, data.capability));
