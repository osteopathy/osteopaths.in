import { getRequest } from "@tanstack/react-start/server";
import { createServerFn } from "@tanstack/react-start";
import { listCoupons, createCoupon, updateCoupon, toggleCouponActive, deleteCoupon } from "./server";
import { normalizeCouponInput } from "./form";

export const listCouponsFn = createServerFn({ method: "GET" })
	.handler(async () => {
		const request = getRequest();
		return listCoupons(request.headers);
	});

export const createCouponFn = createServerFn({ method: "POST" })
	.validator((input: Record<string, string>) => normalizeCouponInput(input))
	.handler(async ({ data }) => {
		const request = getRequest();
		return createCoupon(request.headers, data);
	});

export const updateCouponFn = createServerFn({ method: "POST" })
	.validator((input: { id: string; raw: Record<string, string> }) => ({ id: input.id, normalized: normalizeCouponInput(input.raw) }))
	.handler(async ({ data }) => {
		const request = getRequest();
		return updateCoupon(request.headers, data.id, data.normalized);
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
