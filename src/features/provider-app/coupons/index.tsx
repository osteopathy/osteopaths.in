import { useCallback, useEffect, useState } from "react";
import Form from "#/components/form";
import { Button } from "#/components/ui/button";
import { toast } from "#/components/ui/toast";
import { listCouponsFn, createCouponFn, updateCouponFn, toggleCouponActiveFn, deleteCouponFn } from "./functions";
import { createCouponFields } from "./form";
import type { CouponRecord } from "./server";

function formatDiscount(coupon: CouponRecord): string {
	return coupon.discountKind === "percentage" ? `${coupon.discountAmount}%` : `₹${coupon.discountAmount}`;
}

function formatExpiry(expiresAt: number | null): string {
	if (!expiresAt) return "No expiry";
	const d = new Date(expiresAt);
	return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function usageText(coupon: CouponRecord): string {
	if (coupon.usageLimit == null) return `${coupon.usageCount} used`;
	return `${coupon.usageCount}/${coupon.usageLimit} used`;
}

export function CouponsPage() {
	const [coupons, setCoupons] = useState<CouponRecord[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [editing, setEditing] = useState<CouponRecord | null>(null);
	const [showForm, setShowForm] = useState(false);
	const [formErrors, setFormErrors] = useState<Record<string, string> | null>(null);
	const [submitting, setSubmitting] = useState(false);

	const load = useCallback(async () => {
		try {
			setLoading(true);
			const data = await listCouponsFn();
			setCoupons(data);
			setError(null);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to load coupons.");
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => { void load(); }, [load]);

	const handleSubmit = useCallback(async (raw: Record<string, string>) => {
		setSubmitting(true);
		setFormErrors(null);
		try {
			if (editing) {
				await updateCouponFn({ data: { id: editing.id, raw } });
				toast.add({ title: "Coupon updated", type: "success" });
			} else {
				await createCouponFn({ data: raw });
				toast.add({ title: "Coupon created", type: "success" });
			}
			setShowForm(false);
			setEditing(null);
			await load();
		} catch (e) {
			setFormErrors({ root: e instanceof Error ? e.message : "Unable to save coupon." });
		} finally {
			setSubmitting(false);
		}
	}, [editing, load]);

	const handleToggle = useCallback(async (coupon: CouponRecord) => {
		try {
			await toggleCouponActiveFn({ data: { id: coupon.id, isActive: !coupon.isActive } });
			toast.add({ title: coupon.isActive ? "Coupon deactivated" : "Coupon activated", type: "success" });
			await load();
		} catch (e) {
			toast.add({ title: e instanceof Error ? e.message : "Unable to toggle coupon.", type: "error" });
		}
	}, [load]);

	const handleDelete = useCallback(async (coupon: CouponRecord) => {
		try {
			await deleteCouponFn({ data: { id: coupon.id } });
			toast.add({ title: "Coupon deleted", type: "success" });
			await load();
		} catch (e) {
			toast.add({ title: e instanceof Error ? e.message : "Unable to delete coupon.", type: "error" });
		}
	}, [load]);

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="flex items-center justify-between">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Coupons</p>
						<h1 className="mt-1 text-xl font-semibold">Manage coupons</h1>
					</div>
					<Button size="sm" onClick={() => { setEditing(null); setShowForm(true); }}>Add coupon</Button>
				</div>

				{error ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

				{showForm ? (
					<div className="mt-4 rounded-lg border border-border p-4">
						<h2 className="text-sm font-semibold mb-3">{editing ? "Edit coupon" : "Create coupon"}</h2>
						{formErrors?.root ? <p className="mb-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{formErrors.root}</p> : null}
						<Form
							key={editing?.id ?? "new"}
							className="space-y-3"
							fields={createCouponFields(editing ?? undefined)}
							errors={formErrors ?? undefined}
							onSubmit={handleSubmit}
						>
							{(Render) => (
								<>
									<Render className="grid gap-3 sm:grid-cols-2" />
									<div className="flex gap-2">
										<Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save"}</Button>
										<Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditing(null); setFormErrors(null); }}>Cancel</Button>
									</div>
								</>
							)}
						</Form>
					</div>
				) : null}
			</section>

			{loading ? <p className="text-sm text-muted-foreground">Loading coupons...</p> : null}

			{!loading && coupons.length === 0 && !showForm ? (
				<p className="text-sm text-muted-foreground">No coupons yet. Create one to offer discounts to clients.</p>
			) : null}

			{coupons.length > 0 ? (
				<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
					<table className="w-full text-sm">
						<thead>
							<tr className="border-b border-border text-left text-muted-foreground">
								<th className="pb-2 font-medium">Code</th>
								<th className="pb-2 font-medium">Discount</th>
								<th className="pb-2 font-medium">Expiry</th>
								<th className="pb-2 font-medium">Usage</th>
								<th className="pb-2 font-medium">Status</th>
								<th className="pb-2 font-medium text-right">Actions</th>
							</tr>
						</thead>
						<tbody>
							{coupons.map((coupon) => (
								<tr key={coupon.id} className="border-b border-border last:border-b-0">
									<td className="py-2 font-mono">{coupon.code}</td>
									<td className="py-2">{formatDiscount(coupon)}</td>
									<td className="py-2">{formatExpiry(coupon.expiresAt)}</td>
									<td className="py-2">{usageText(coupon)}</td>
									<td className="py-2">
										<span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${coupon.isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
											{coupon.isActive ? "Active" : "Inactive"}
										</span>
									</td>
									<td className="py-2 text-right">
										<div className="flex justify-end gap-1">
											<Button size="sm" variant="outline" onClick={() => { setEditing(coupon); setShowForm(true); }}>Edit</Button>
											<Button size="sm" variant="outline" onClick={() => void handleToggle(coupon)}>{coupon.isActive ? "Deactivate" : "Activate"}</Button>
											{coupon.usageCount === 0 ? (
												<Button size="sm" variant="outline" className="text-destructive" onClick={() => void handleDelete(coupon)}>Delete</Button>
											) : null}
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</section>
			) : null}
		</main>
	);
}
