import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import {
	onboardingSubmitSchema,
	type OnboardingSubmitPayload
} from "#/features/osteopathy/onboarding.form";
import { submitOnboardingApplicationFn } from "#/features/osteopathy/onboarding.functions";

export const Route = createFileRoute("/onboarding/osteopath")({
	component: OnboardingOsteopathPage
});

function OnboardingOsteopathPage() {
	const navigate = useNavigate();
	const { onSubmit, error, formErrors, isPending } = useFormServerMutation(
		submitOnboardingApplicationFn,
		{
			onSuccess: async () => {
				await navigate({ to: "/onboarding/status" });
			}
		}
	);

	async function handleSubmit(data: OnboardingSubmitPayload) {
		await onSubmit(data);
	}

	return (
		<main className="page-wrap px-4 pb-12 pt-10">
			<section className="island-shell mx-auto max-w-3xl rounded-2xl p-6 sm:p-8">
				<p className="island-kicker mb-2">Osteopath Onboarding</p>
				<h1 className="mt-0 text-2xl font-semibold text-(--sea-ink) sm:text-3xl">
					Apply to join the osteopathy directory
				</h1>
				<p className="mb-6 text-sm text-(--sea-ink-soft)">
					Manual verification is required before your profile appears in search.
					You can always check your status in{" "}
					<Link to="/onboarding/status" className="font-semibold text-(--sea-ink) underline">
						onboarding status
					</Link>
					.
				</p>

				<Form
					fields={onboardingSubmitSchema.fields}
					errors={formErrors || undefined}
					onSubmit={handleSubmit}
				>
					<p className="mt-4 text-xs text-(--sea-ink-soft)">
						I confirm my details are accurate and I agree to manual verification by submitting this form.
					</p>

					{error ? (
						<p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
							{error}
						</p>
					) : null}

					<div className="mt-6 flex flex-wrap items-center gap-3">
						<button
							type="submit"
							disabled={isPending}
							className="rounded-xl bg-(--sea-ink) px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
						>
							{isPending ? "Submitting..." : "Submit application"}
						</button>
						<Link to="/search" className="text-sm font-medium text-(--sea-ink) underline">
							Browse osteopaths
						</Link>
					</div>
				</Form>
			</section>
		</main>
	);
}
