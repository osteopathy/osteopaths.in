import type { FieldDef } from "#/components/form";
import type { CouponRecord } from "./server";

type CouponFormValues = {
	code: string;
	discountKind: "fixed" | "percentage";
	discountAmount: number;
	expiresAt: string;
	usageLimit: string;
};

export function createCouponFields(existing?: CouponRecord): FieldDef[] {
	return [
		{
			type: "text",
			key: "code",
			label: "Coupon code",
			placeholder: "e.g. WELCOME20",
			required: true,
			initialValue: existing?.code ?? "",
		},
		{
			type: "select",
			key: "discountKind",
			label: "Discount type",
			required: true,
			initialValue: existing?.discountKind ?? "fixed",
			options: [
				{ label: "Fixed amount", value: "fixed" },
				{ label: "Percentage", value: "percentage" },
			],
		},
		{
			type: "number",
			key: "discountAmount",
			label: "Discount amount",
			placeholder: "0.00",
			required: true,
			initialValue: existing?.discountAmount ?? "",
		},
		{
			type: "date",
			key: "expiresAt",
			label: "Expiry date",
			initialValue: existing?.expiresAt ? new Date(existing.expiresAt).toISOString().split("T")[0] : "",
		},
		{
			type: "number",
			key: "usageLimit",
			label: "Usage limit",
			placeholder: "Unlimited",
			initialValue: existing?.usageLimit ?? "",
		},
	];
}

export function normalizeCouponInput(raw: Record<string, string>): {
	code: string;
	discountKind: "fixed" | "percentage";
	discountAmount: number;
	expiresAt: number | null;
	usageLimit: number | null;
} {
	const code = (raw.code ?? "").trim().toUpperCase();
	const discountKind = raw.discountKind === "percentage" ? "percentage" : "fixed";
	const discountAmount = Number(raw.discountAmount);
	const expiresAt = raw.expiresAt ? new Date(raw.expiresAt).getTime() : null;
	const usageLimit = raw.usageLimit ? Number(raw.usageLimit) : null;
	return { code, discountKind, discountAmount, expiresAt, usageLimit };
}
