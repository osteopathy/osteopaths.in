import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { toast } from "#/components/ui/toast";
import {
	listHideableFields,
	validateOverrides,
	type HideableFieldDescriptor,
	type OnboardingFieldOverrides,
} from "#/features/osteopathy/onboarding-overrides";
import { updateServiceOnboardingFieldsFn } from "./functions";
import type { AdminServiceDetails } from "./server";

function sameOverrides(a: OnboardingFieldOverrides, b: OnboardingFieldOverrides) {
	const normalize = (value: OnboardingFieldOverrides) =>
		JSON.stringify(Object.keys(value).sort().map((key) => [key, value[key].defaultValue ?? null]));
	return normalize(a) === normalize(b);
}

function DefaultValueControl({
	field,
	value,
	onChange,
}: {
	field: HideableFieldDescriptor;
	value: string | string[] | undefined;
	onChange: (value: string | string[] | undefined) => void;
}) {
	if (field.kind === "list") {
		return <p className="text-xs text-muted-foreground">Hidden from the form; new providers start with none.</p>;
	}

	if (field.kind === "single") {
		return (
			<select
				aria-label={`Default for ${field.label}`}
				className="h-9 w-full rounded-lg border border-input bg-background px-2 text-sm"
				value={typeof value === "string" ? value : ""}
				onChange={(event) => onChange(event.target.value || undefined)}
			>
				<option value="">{field.required && !field.builtInDefault ? "Choose a default…" : "No default"}</option>
				{field.items.map((item) => (
					<option key={item.value} value={item.value}>{item.label}</option>
				))}
			</select>
		);
	}

	if (field.kind === "multiple") {
		const selected = Array.isArray(value) ? value : [];
		return (
			<div className="grid gap-1.5 sm:grid-cols-2">
				{field.items.map((item) => (
					<label key={item.value} className="flex items-center gap-2 text-sm">
						<input
							type="checkbox"
							className="size-4"
							checked={selected.includes(item.value)}
							onChange={(event) => {
								const next = event.target.checked ? [...selected, item.value] : selected.filter((entry) => entry !== item.value);
								onChange(next.length ? next : undefined);
							}}
						/>
						{item.label}
					</label>
				))}
			</div>
		);
	}

	return (
		<Input
			aria-label={`Default for ${field.label}`}
			value={typeof value === "string" ? value : ""}
			onChange={(event) => onChange(event.target.value || undefined)}
			placeholder="No default"
		/>
	);
}

/**
 * Lets an admin hide a handful of onboarding-form fields for this Service and
 * pin the value submitted in their place. Not a form editor: the field list is
 * a fixed whitelist (see `HIDEABLE_ONBOARDING_FIELDS`).
 */
export function OnboardingFieldsCard({ service }: { service: AdminServiceDetails["service"] }) {
	const fields = useMemo(() => listHideableFields(), []);
	const saved = service.onboardingFieldOverrides ?? {};
	const [draft, setDraft] = useState<OnboardingFieldOverrides>(saved);
	const [reason, setReason] = useState("");
	const updateFn = useServerFn(updateServiceOnboardingFieldsFn);
	const queryClient = useQueryClient();

	const dirty = !sameOverrides(draft, saved);
	const problem = validateOverrides(draft);

	const mutation = useMutation({
		mutationFn: () => updateFn({ data: { serviceId: service.id, overrides: draft, reason: reason || undefined } }),
		onSuccess: () => {
			setReason("");
			void queryClient.invalidateQueries({ queryKey: ["admin", "service", service.id] });
			toast.add({ title: "Onboarding form updated", type: "success" });
		},
		onError: (error) => {
			toast.add({ title: "Could not update onboarding form", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
		},
	});

	function setHidden(key: string, hidden: boolean) {
		setDraft((prev) => {
			const next = { ...prev };
			if (hidden) next[key] = {};
			else delete next[key];
			return next;
		});
	}

	function setDefault(key: string, defaultValue: string | string[] | undefined) {
		setDraft((prev) => ({ ...prev, [key]: defaultValue === undefined ? {} : { defaultValue } }));
	}

	return (
		<form
			className="space-y-4"
			onSubmit={(event) => {
				event.preventDefault();
				mutation.mutate();
			}}
		>
			<p className="text-sm text-muted-foreground">
				Hide questions that don&apos;t apply to this Service. A hidden question is not shown to applicants; the default below is
				recorded for them instead.
			</p>
			<ul className="space-y-2">
				{fields.map((field) => {
					const hidden = field.key in draft;
					return (
						<li key={field.key} className="space-y-2 rounded-lg border border-border bg-background p-3">
							<div className="flex items-center justify-between gap-3">
								<span className="text-sm font-medium">
									{field.label}
									{field.required ? <span className="ml-1 text-xs font-normal text-muted-foreground">(required)</span> : null}
								</span>
								<label className="flex items-center gap-2 text-sm">
									<input
										type="checkbox"
										className="size-4"
										aria-label={`Hide ${field.label}`}
										checked={hidden}
										onChange={(event) => setHidden(field.key, event.target.checked)}
									/>
									Hide
								</label>
							</div>
							{hidden ? (
								<div className="space-y-1">
									<DefaultValueControl field={field} value={draft[field.key]?.defaultValue} onChange={(value) => setDefault(field.key, value)} />
									{field.builtInDefault && !draft[field.key]?.defaultValue && field.kind !== "list" ? (
										<p className="text-xs text-muted-foreground">Uses the form&apos;s built-in default.</p>
									) : null}
								</div>
							) : null}
						</li>
					);
				})}
			</ul>
			{dirty ? (
				<div className="space-y-1.5">
					<Label htmlFor="onboarding-fields-reason">Reason (optional)</Label>
					<Input id="onboarding-fields-reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Why this change is being made" />
				</div>
			) : null}
			{problem ? <p role="alert" className="text-sm text-destructive">{problem}</p> : null}
			<Button type="submit" size="sm" disabled={!dirty || Boolean(problem) || mutation.isPending}>
				{mutation.isPending ? "Saving…" : "Save onboarding form"}
			</Button>
		</form>
	);
}
