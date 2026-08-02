import { useEffect, useState } from "react"
import Form from "#/components/form"
import { useFormServerMutation } from "#/components/form/use-form-server-mutation"
import {
	onboardingFields,
} from "#/features/osteopathy/onboarding.form"
import { submitOnboardingApplicationFn } from "#/features/osteopathy/onboarding.functions"
import { authClient } from "#/lib/auth-client"
import { Badge } from "@/components/ui/badge"
import {
	Stepper,
	StepperContent,
	StepperIndicator,
	StepperItem,
	StepperNav,
	StepperPanel,
	StepperSeparator,
	StepperTitle,
	StepperTrigger,
} from "@/components/form/stepper"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, CheckIcon, HugeiconsFreeIcons, Loading01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import type { InferFormShape } from "#/components/form/schema"

export const Route = createFileRoute("/osteopathy/onboarding")({
	component: OsteopathyOnboardingPage,
})

const steps = [
	{
		title: "Profile basics",
		description: "Start with your identity, profile photo, and short professional bio.",
		paths: ["photo", "gp1", "email", "description"],
	},
	{
		title: "Location & contact",
		description: "Share your clinic location, core experience, and patient contact details.",
		paths: ["address", "grp1", "grp0", "grpWhatsapp"],
	},
	{
		title: "Availability & bookings",
		description: "Define your timezone, weekly slots, buffers, and booking/map links.",
		paths: ["availabilityMode", "simpleAvailability", "timezone", "weekly", "bufGr", "grp5"],
	},
	{
		title: "Services & presence",
		description: "List what you offer and where patients can find you online.",
		paths: ["services", "testimonials", "videoTestimonials", "socialLinks"],
	},
	{
		title: "Credentials",
		description: "Your certificates and achievements",
		paths: ["credentials"],
	},
] as const

const ONBOARDING_DRAFT_STORAGE_KEY = "lead-teacher:osteopathy:onboarding-draft"

function readOnboardingDraft(): Record<string, unknown> {
	if (typeof window === "undefined") return {}
	try {
		const stored = window.localStorage.getItem(ONBOARDING_DRAFT_STORAGE_KEY)
		return stored ? JSON.parse(stored) as Record<string, unknown> : {}
	} catch {
		return {}
	}
}

function isFieldGroup(value: unknown): value is Record<string, unknown> {
	return Boolean(value && typeof value === "object" && !("type" in value))
}

function fieldGroupContains(field: unknown, key: string): boolean {
	if (!isFieldGroup(field)) return false

	return Object.entries(field).some(([childKey, childField]) =>
		childKey === key || fieldGroupContains(childField, key),
	)
}

function OsteopathyOnboardingPage() {
	const navigate = useNavigate()
	const [currentStep, setCurrentStep] = useState(1)
	const [draftValues] = useState(readOnboardingDraft)
	const { data: session, isPending: sessionPending } = authClient.useSession()
	const [accountPassword, setAccountPassword] = useState("")
	const [confirmPassword, setConfirmPassword] = useState("")
	const [accountError, setAccountError] = useState<string | null>(null)
	const [isOnboardingSubmitStarted, setIsOnboardingSubmitStarted] = useState(false)
	const { onSubmit, error, formErrors, isPending } = useFormServerMutation(
		submitOnboardingApplicationFn,
		{
			onSuccess: async () => {
				window.localStorage.removeItem(ONBOARDING_DRAFT_STORAGE_KEY)
				await navigate({ to: "/osteopathy" })
			},
		}
	)

	useEffect(() => {
		if (!sessionPending && session?.user && !isOnboardingSubmitStarted) {
			void navigate({ to: "/osteopathy" })
		}
	}, [isOnboardingSubmitStarted, navigate, session?.user, sessionPending])

	function setActiveStepNumber(errorPath: string) {
		const rootPath = errorPath.replace(/\[(\d+)\]/g, ".$1").split(".")[0]
		const stepIndex = steps.findIndex((step) =>
			step.paths.some((path) =>
				path === rootPath || fieldGroupContains(onboardingFields[path], rootPath),
			),
		)

		if (stepIndex >= 0) {
			setCurrentStep(stepIndex + 1)
		}
	}

	useEffect(() => {
		const firstErrorPath = formErrors ? Object.keys(formErrors)[0] : undefined
		if (firstErrorPath) {
			setActiveStepNumber(firstErrorPath)
		}
	}, [formErrors])

	function handleFormErrors(errors: Record<string, string | string[]>) {
		const firstErrorPath = Object.keys(errors)[0]
		if (firstErrorPath) {
			setActiveStepNumber(firstErrorPath)
		}
	}

	async function submitWithOptionalSignup(data: InferFormShape<typeof onboardingFields>) {
		setAccountError(null)
		setIsOnboardingSubmitStarted(true)

		if (!session?.user) {
			if (!accountPassword || accountPassword.length < 8) {
				setAccountError("Password must be at least 8 characters.")
				return
			}

			if (accountPassword !== confirmPassword) {
				setAccountError("Passwords do not match.")
				return
			}

			const signup = await authClient.signUp.email({
				name: String(data.fullName ?? "").trim(),
				email: String(data.email ?? "").trim(),
				password: accountPassword,
			})

			if (signup?.error) {
				setAccountError("Unable to create this account. Please use a different email address.")
				setIsOnboardingSubmitStarted(false)
				return
			}
		}

		await onSubmit(data)
	}

	return (
		<main className="page-wrap px-4 pb-12 pt-10">
			<section className="island-shell mx-auto max-w-6xl rounded-2xl p-6 sm:p-8">
				<Button nativeButton={false} render={<Link to="/" />} type="button">
					<HugeiconsIcon icon={ArrowLeft} />
					Back to Homepage
				</Button>

				<h1 className="my-4 text-2xl font-semibold text-foreground sm:text-3xl">
					Apply to join the osteopathy directory
				</h1>

				<Form
					className="space-y-8"
					fields={onboardingFields}
					defaultValues={draftValues}
					onValuesChange={(values) => {
						try {
							window.localStorage.setItem(ONBOARDING_DRAFT_STORAGE_KEY, JSON.stringify(values))
						} catch {
							// Draft persistence is best effort when storage is unavailable.
						}
					}}
					errors={formErrors || undefined}
					onErrorsChange={handleFormErrors}
					onSubmit={submitWithOptionalSignup}
				>
					{(Render) => (
						<>
							<Stepper
								value={currentStep}
								onValueChange={setCurrentStep}
								indicators={{
									completed: <HugeiconsIcon icon={CheckIcon} className="size-3.5" />,
									loading: <HugeiconsIcon icon={Loading01Icon} className="size-3.5 animate-spin" />,
								}}
								className="w-full space-y-8"
							>
								<StepperNav className="gap-3">
									{steps.map((step, index) => (
										<StepperItem
											key={step.title}
											step={index + 1}
											className="relative flex-1 items-start"
										>
											<StepperTrigger type="button" className="flex grow flex-col items-start justify-center gap-2.5 rounded-2xl px-0">
												<StepperIndicator className="size-8 border-2 data-[state=inactive]:border-border data-[state=inactive]:bg-transparent data-[state=inactive]:text-muted-foreground data-[state=completed]:text-background">
													{index + 1}
												</StepperIndicator>
												<div className="flex flex-col items-start gap-1">
													<div className="text-muted-foreground text-[10px] font-semibold uppercase">
														Step {index + 1}
													</div>
													<StepperTitle className="text-start text-base font-semibold group-data-[state=inactive]/step:text-muted-foreground">
														{step.title}
													</StepperTitle>
													<div>
														<Badge className="hidden group-data-[state=active]/step:inline-flex">In Progress</Badge>
														<Badge className="hidden group-data-[state=completed]/step:inline-flex">Completed</Badge>
														<Badge
															variant="secondary"
															className="hidden text-muted-foreground group-data-[state=inactive]/step:inline-flex"
														>
															Pending
														</Badge>
													</div>
												</div>
											</StepperTrigger>

											{steps.length > index + 1 && (
												<StepperSeparator className="absolute inset-x-0 inset-s-9 top-4 m-0 group-data-[orientation=horizontal]/stepper-nav:w-[calc(100%-2rem)] group-data-[orientation=horizontal]/stepper-nav:flex-none" />
											)}
										</StepperItem>
									))}
								</StepperNav>

								<StepperPanel className="text-sm">
									{steps.map((step, index) => (
										<StepperContent
											key={step.title}
											forceMount
											value={index + 1}
											className="rounded-2xl border border-border/60 bg-background/70 p-5 sm:p-6"
										>
											<div className="mb-5">
												<h2 className="text-xl font-semibold text-foreground">{step.title}</h2>
												<p className="mt-1 text-sm text-muted-foreground">{step.description}</p>
											</div>
											<div className="flex flex-col gap-y-5">
												{step.paths.map((path) => (
													<div key={path}><Render path={path} className="flex gap-y-4" /></div>
												))}
											</div>
										</StepperContent>
									))}
								</StepperPanel>
							</Stepper>

							{!(currentStep < steps.length) && (!session?.user ? (
								<div className="rounded-2xl border border-border/60 bg-background/70 p-4 sm:p-5">
									<p className="mb-3 text-sm font-semibold text-foreground">Create your account to finish onboarding</p>
									<div className="grid gap-3 sm:grid-cols-2">
										<div className="space-y-1.5">
											<Label htmlFor="onboarding-password">Password</Label>
											<Input
												id="onboarding-password"
												type="password"
												value={accountPassword}
												onChange={(event) => setAccountPassword(event.currentTarget.value)}
												placeholder="Minimum 8 characters"
												autoComplete="new-password"
												disabled={isPending}
											/>
										</div>
										<div className="space-y-1.5">
											<Label htmlFor="onboarding-confirm-password">Confirm password</Label>
											<Input
												id="onboarding-confirm-password"
												type="password"
												value={confirmPassword}
												onChange={(event) => setConfirmPassword(event.currentTarget.value)}
												placeholder="Repeat password"
												autoComplete="new-password"
												disabled={isPending}
											/>
										</div>
									</div>
									{accountError ? (
										<p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
											{accountError}
										</p>
									) : null}
								</div>
							) : <></>)}
							{!(currentStep < steps.length) && (
								<p className="text-xs text-muted-foreground">
									I confirm my details are accurate and agree to submit this profile.
								</p>
							)}
							{error ? (
								<p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
									{error}
								</p>
							) : null}
							<div className="flex flex-wrap items-center justify-between gap-3">
								<div className="flex flex-wrap items-center gap-3">
									<Button
										type="button"
										variant="outline"
										onClick={() => setCurrentStep((prev) => prev - 1)}
										disabled={currentStep === 1 || isPending}
									>
										Previous
									</Button>
									{currentStep < steps.length ? (
										<Button
											type="button"
											onClick={() => setCurrentStep((prev) => Math.min(prev + 1, steps.length))}
											disabled={isPending}
										>
											Next
										</Button>
									) : (
										<Button type="submit" disabled={isPending}>
											{isPending ? "Submitting..." : session?.user ? "Submit application" : "Create account & submit application"}
										</Button>
									)}
								</div>
								<Link to="/" className="text-sm font-medium text-foreground underline">
									Browse osteopaths
								</Link>
							</div>
						</>
					)}
				</Form>
			</section>
		</main>
	)
}
