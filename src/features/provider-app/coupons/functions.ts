import { getRequest } from "@tanstack/react-start/server";
import { createServerFn } from "@tanstack/react-start";
import { listCoupons, createCoupon, updateCoupon, toggleCouponActive, deleteCoupon } from "./server";
import { createCouponSchema, editCouponSchema } from "./form";

export const listCouponsFn = createServerFn({ method: "GET" })
	.handler(async () => {
		const request = getRequest();
		return listCoupons(request.headers);
	});

export const createCouponFn = createServerFn({ method: "POST" })
	.validator(createCouponSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return createCoupon(request.headers, {
			code: data.code,
			discountKind: data.discountKind as "fixed" | "percentage",
			discountAmount: data.discountAmount,
			expiresAt: data.expiresAt ? new Date(data.expiresAt).getTime() : null,
			usageLimit: data.usageLimit,
		});
	});

export const updateCouponFn = createServerFn({ method: "POST" })
	.validator(editCouponSchema)
	.handler(async ({ data }) => {
		const request = getRequest();
		return updateCoupon(request.headers, data.id, {
			code: data.code,
			discountKind: data.discountKind as "fixed" | "percentage",
			discountAmount: data.discountAmount,
			expiresAt: data.expiresAt ? new Date(data.expiresAt).getTime() : null,
			usageLimit: data.usageLimit,
		});
	});

export const toggleCouponActiveFn = createServerFn({ method: "POST" })
	.validator((input: { id: string; isActive: boolean }) => input)
	.handler(async ({ data }) => {
		const request = getRequest();
		return toggleCouponActive(request.headers, data.id, data.isActive);
	});

export const deleteCouponFn = createServerFn({ method: "POST" })
	.validator((input: { id: string }) => input)
	.handler(async ({ data }) => {
		const request = getRequest();
		return deleteCoupon(request.headers, data.id);
	});
