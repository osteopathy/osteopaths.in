import { useState } from "react";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { toast } from "#/components/ui/toast";
import { submitFeedbackFn } from "./feedback.functions";
import { feedbackFields } from "./form";
import type { FeedbackCategory, FeedbackFormValues } from "./form";

function screenshotHelpText(category: FeedbackCategory) {
	if (category === "feature_request") {
		return "Describe the outcome you want and any workaround you have tried.";
	}
	if (category === "bug_report") {
		return "Include what you expected, what happened, and steps to reproduce.";
	}
	return "Share anything else that would help us improve the experience.";
}

export function FeedbackFormAction() {
	const [open, setOpen] = useState(false);
	const [formKey, setFormKey] = useState(0);
	const [category, setCategory] = useState<FeedbackCategory>("general_feedback");
	const { onSubmit, error, formErrors, isPending, setError, setFormErrors } = useFormServerMutation(submitFeedbackFn, {
		onSuccess: async (result) => {
			toast.add({ title: result?.reference ? `Thanks for the feedback (${result.reference})` : "Thanks for the feedback", type: "success" });
			closeFeedback();
		},
	});

	function resetForm() {
		setFormKey((current) => current + 1);
		setCategory("general_feedback");
		setError(null);
		setFormErrors(null);
	}

	function closeFeedback() {
		resetForm();
		setOpen(false);
	}

	async function handleSubmit(values: FeedbackFormValues) {
		await onSubmit({
			...values,
			routePath: window.location.pathname,
			routeContext: "Settings > System settings > Give feedback",
		});
	}

	return (
		<>
			<Button type="button" variant="outline" className="w-full justify-start px-3 py-3" onClick={() => setOpen(true)}>
				Give feedback
				<span className="mt-1 block text-left text-xs font-normal text-muted-foreground">Share a bug, idea, or general note.</span>
			</Button>

			<ResponsiveFormOverlay
				description="Tell us what is working, what is not, or what would help most."
				onOpenChange={(nextOpen) => {
					setOpen(nextOpen);
					if (!nextOpen) {
						resetForm();
					}
				}}
				open={open}
				title="Give feedback"
			>
				<div className="space-y-4">
					<p className="text-sm text-muted-foreground">{screenshotHelpText(category)}</p>

					{error ? (
						<p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
							{error}
						</p>
					) : null}

					<Form
						key={formKey}
						fields={feedbackFields}
						errors={formErrors ?? undefined}
						className="space-y-4"
						onValuesChange={(values) => {
							const nextCategory = String(values.category ?? "general_feedback") as FeedbackCategory;
							setCategory(nextCategory);
						}}
						onSubmit={handleSubmit}
					>
						{(Render) => (
							<>
								<Render className="space-y-5 flex flex-col" />
								<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
									<Button type="button" variant="outline" onClick={closeFeedback}>
										Cancel
									</Button>
									<Button type="submit" disabled={isPending}>
										{isPending ? "Sending..." : "Send feedback"}
									</Button>
								</div>
							</>
						)}
					</Form>
				</div>
			</ResponsiveFormOverlay>
		</>
	);
}
