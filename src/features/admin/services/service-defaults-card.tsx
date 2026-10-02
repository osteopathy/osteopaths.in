import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { toast } from "#/components/ui/toast";
import type { PracticeSettingOption } from "#/db/schema";
import { updateServiceDefaultsFn } from "./functions";
import type { AdminServiceDetails } from "./server";
import {
	practiceSettingKey,
	resolveDefaultOffering,
	validateDefaultOffering,
	validatePracticeSettings,
} from "./service-settings";

/**
 * The two things a Service's admin owns for new providers: the Offering every
 * profile starts with, and the list behind "Are you practicing?".
 */
export function ServiceDefaultsCard({ service }: { service: AdminServiceDetails["service"] }) {
	const fallback = resolveDefaultOffering({ name: service.name, defaultOffering: null });
	const saved = service.defaultOffering;
	const [name, setName] = useState(saved?.name ?? "");
	const [duration, setDuration] = useState(String(saved?.durationMinutes ?? fallback.durationMinutes));
	const [price, setPrice] = useState(String(saved?.price ?? fallback.price));
	const [settings, setSettings] = useState<PracticeSettingOption[]>(service.practiceSettings);
	const [newLabel, setNewLabel] = useState("");
	const [reason, setReason] = useState("");
	const updateFn = useServerFn(updateServiceDefaultsFn);
	const queryClient = useQueryClient();

	// A blank name means "use the fallback", so the default offering is cleared.
	const defaultOffering = name.trim()
		? { name: name.trim(), durationMinutes: Number(duration), price: Number(price) }
		: null;
	const problem = validateDefaultOffering(defaultOffering) ?? validatePracticeSettings(settings);
	const dirty =
		JSON.stringify(defaultOffering) !== JSON.stringify(saved) ||
		JSON.stringify(settings) !== JSON.stringify(service.practiceSettings);

	const mutation = useMutation({
		mutationFn: () =>
			updateFn({ data: { serviceId: service.id, defaultOffering, practiceSettings: settings, reason: reason || undefined } }),
		onSuccess: () => {
			setReason("");
			void queryClient.invalidateQueries({ queryKey: ["admin", "service", service.id] });
			toast.add({ title: "Defaults updated", type: "success" });
		},
		onError: (error) => {
			toast.add({ title: "Could not update defaults", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
		},
	});

	function addSetting() {
		const label = newLabel.trim();
		const value = practiceSettingKey(label);
		if (!label || !value || settings.some((option) => option.value === value)) return;
		setSettings((prev) => [...prev, { value, label }]);
		setNewLabel("");
	}

	return (
		<form
			className="space-y-6"
			onSubmit={(event) => {
				event.preventDefault();
				mutation.mutate();
			}}
		>
			<div className="space-y-3">
				<div>
					<h3 className="text-sm font-semibold">Default offering</h3>
					<p className="text-sm text-muted-foreground">
						Every new provider starts with this Offering. Leave the name blank to use &ldquo;{fallback.name}&rdquo;.
					</p>
				</div>
				<div className="grid gap-3 sm:grid-cols-3">
					<div className="space-y-1.5 sm:col-span-1">
						<Label htmlFor="default-offering-name">Name</Label>
						<Input id="default-offering-name" value={name} onChange={(event) => setName(event.target.value)} placeholder={fallback.name} />
					</div>
					<div className="space-y-1.5">
						<Label htmlFor="default-offering-duration">Minutes</Label>
						<Input id="default-offering-duration" inputMode="numeric" value={duration} onChange={(event) => setDuration(event.target.value)} />
					</div>
					<div className="space-y-1.5">
						<Label htmlFor="default-offering-price">Price (INR)</Label>
						<Input id="default-offering-price" inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} />
					</div>
				</div>
			</div>

			<div className="space-y-3">
				<div>
					<h3 className="text-sm font-semibold">Practice settings</h3>
					<p className="text-sm text-muted-foreground">The choices behind &ldquo;Are you practicing?&rdquo; for this Service.</p>
				</div>
				<ul className="space-y-2">
					{settings.map((option, index) => (
						<li key={option.value} className="flex items-center gap-2">
							<Input
								aria-label={`Label for ${option.value}`}
								value={option.label}
								onChange={(event) =>
									setSettings((prev) => prev.map((item, i) => (i === index ? { ...item, label: event.target.value } : item)))
								}
							/>
							<Button
								type="button"
								variant="outline"
								size="sm"
								aria-label={`Remove ${option.label}`}
								onClick={() => setSettings((prev) => prev.filter((_, i) => i !== index))}
							>
								Remove
							</Button>
						</li>
					))}
				</ul>
				<div className="flex items-center gap-2">
					<Input aria-label="New practice setting" value={newLabel} onChange={(event) => setNewLabel(event.target.value)} placeholder="Add a setting, e.g. Home visits" />
					<Button type="button" variant="outline" size="sm" onClick={addSetting} disabled={!practiceSettingKey(newLabel)}>
						Add
					</Button>
				</div>
			</div>

			{dirty ? (
				<div className="space-y-1.5">
					<Label htmlFor="service-defaults-reason">Reason (optional)</Label>
					<Input id="service-defaults-reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Why this change is being made" />
				</div>
			) : null}
			{dirty && problem ? <p role="alert" className="text-sm text-destructive">{problem}</p> : null}
			<Button type="submit" disabled={!dirty || Boolean(problem) || mutation.isPending}>
				{mutation.isPending ? "Saving…" : "Save defaults"}
			</Button>
		</form>
	);
}
