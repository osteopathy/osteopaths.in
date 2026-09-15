import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";

const couponBaseFields = {
	code: {
		type: "text",
		label: "Coupon code",
		required: true,
		minLength: 3,
		placeholder: "e.g. WELCOME20",
	},
	discountKind: {
		type: "native-select",
		label: "Discount type",
		required: true,
		defaultValue: "fixed",
		items: [
			{ label: "Fixed amount", value: "fixed" },
			{ label: "Percentage", value: "percentage" },
		],
	},
	discountAmount: {
		type: "number",
		label: "Discount amount",
		required: true,
		placeholder: "0",
	},
	expiresAt: {
		type: "date",
		label: "Expiry date",
	},
	usageLimit: {
		type: "number",
		label: "Usage limit",
		placeholder: "Unlimited",
	},
} satisfies FieldRecord;

export const createCouponFields = couponBaseFields;
export const editCouponFields = {
	id: { type: "hidden", required: true },
	...couponBaseFields,
} satisfies FieldRecord;

export const createCouponSchema = defineForm(createCouponFields);
export const editCouponSchema = defineForm(editCouponFields);
export type CreateCouponFormValues = (typeof createCouponSchema)["~standard"]["types"]["output"];
export type EditCouponFormValues = (typeof editCouponSchema)["~standard"]["types"]["output"];
