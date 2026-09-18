import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Form from "#/components/form";
import { addDefaultValues } from "#/components/form/helpers";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { toast } from "#/components/ui/toast";
import { createCouponFn, updateCouponFn } from "./functions";
import { createCouponFields, editCouponFields, type CreateCouponFormValues, type EditCouponFormValues } from "./form";
import type { CouponRecord } from "./server";
import { useProviderServiceParam } from "../use-provider-service-param";

export function CouponsPage() {
	const service = useProviderServiceParam();
	const queryClient = useQueryClient();
	const [editing, setEditing] = useState<CouponRecord | null>(null);
	const [showForm, setShowForm] = useState(false);

	const createMutation = useFormServerMutation(createCouponFn, {
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["coupons"] });
			toast.add({ title: "Coupon created", type: "success" });
			setShowForm(false);
			setEditing(null);
		},
	});

	const updateMutation = useFormServerMutation(updateCouponFn, {
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["coupons"] });
			toast.add({ title: "Coupon updated", type: "success" });
			setShowForm(false);
			setEditing(null);
		},
	});

	const fields = useMemo(() => {
		if (editing) {
			return addDefaultValues(editCouponFields, {
				id: editing.id,
				code: editing.code,
				discountKind: editing.discountKind,
				discountAmount: editing.discountAmount,
				expiresAt: editing.expiresAt ? new Date(editing.expiresAt) : undefined,
				usageLimit: editing.usageLimit ?? undefined,
			});
		}
		return addDefaultValues(createCouponFields, {
			code: "",
			discountKind: "fixed",
			discountAmount: 0,
			usageLimit: undefined,
		});
	}, [editing]);

	const handleSubmit = async (data: CreateCouponFormValues | EditCouponFormValues) => {
		if (editing) {
			await updateMutation.onSubmit({ service, ...(data as EditCouponFormValues) });
		} else {
			await createMutation.onSubmit({ service, ...(data as CreateCouponFormValues) });
		}
	};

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

				{showForm ? (
					<div className="mt-4 rounded-lg border border-border p-4">
						<h2 className="text-sm font-semibold mb-3">{editing ? "Edit coupon" : "Create coupon"}</h2>
						{(createMutation.error || updateMutation.error) ? <p className="mb-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{createMutation.error || updateMutation.error}</p> : null}
						<Form
							key={editing?.id ?? "new"}
							className="space-y-3"
							fields={fields}
							errors={createMutation.formErrors || updateMutation.formErrors || undefined}
							onSubmit={handleSubmit}
						>
							{(Render) => (
								<>
									<Render className="grid gap-3 sm:grid-cols-2" />
									<div className="flex gap-2">
										<Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
											{createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save"}
										</Button>
										<Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
									</div>
								</>
							)}
						</Form>
					</div>
				) : null}
			</section>

			{createMutation.isPending || updateMutation.isPending ? <p className="text-sm text-muted-foreground">Saving coupon...</p> : null}
		</main>
	);
}
