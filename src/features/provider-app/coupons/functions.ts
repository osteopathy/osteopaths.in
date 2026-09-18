import { getRequest } from "@tanstack/react-start/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { listCoupons, createCoupon, updateCoupon, toggleCouponActive, deleteCoupon } from "./server";
import { createCouponSchema, editCouponSchema } from "./form";
import { withServiceSlug } from "../with-service-slug";

const serviceSlugSchema = z.string().trim().min(1);

export const listCouponsFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: serviceSlugSchema }))
	.handler(async ({ data }) => {
		const request = getRequest();
		return listCoupons(request.headers, data.service);
	});

export const createCouponFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(createCouponSchema))
	.handler(async ({ data }) => {
		const request = getRequest();
		return createCoupon(request.headers, data.service, {
			code: data.data.code,
			discountKind: data.data.discountKind as "fixed" | "percentage",
			discountAmount: data.data.discountAmount,
			expiresAt: data.data.expiresAt ? new Date(data.data.expiresAt).getTime() : null,
			usageLimit: data.data.usageLimit,
		});
	});

export const updateCouponFn = createServerFn({ method: "POST" })
	.validator(withServiceSlug(editCouponSchema))
	.handler(async ({ data }) => {
		const request = getRequest();
		return updateCoupon(request.headers, data.service, data.data.id, {
			code: data.data.code,
			discountKind: data.data.discountKind as "fixed" | "percentage",
			discountAmount: data.data.discountAmount,
			expiresAt: data.data.expiresAt ? new Date(data.data.expiresAt).getTime() : null,
			usageLimit: data.data.usageLimit,
		});
	});

export const toggleCouponActiveFn = createServerFn({ method: "POST" })
	.validator((input: { service: string; id: string; isActive: boolean }) => input)
	.handler(async ({ data }) => {
		const request = getRequest();
		return toggleCouponActive(request.headers, data.service, data.id, data.isActive);
	});

export const deleteCouponFn = createServerFn({ method: "POST" })
	.validator((input: { service: string; id: string }) => input)
	.handler(async ({ data }) => {
		const request = getRequest();
		return deleteCoupon(request.headers, data.service, data.id);
	});
