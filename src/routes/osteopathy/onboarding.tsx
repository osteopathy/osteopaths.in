import { useEffect, useRef, useState } from "react"
import Form from "#/components/form"
import { useFormServerMutation } from "#/components/form/use-form-server-mutation"
import {
	onboardingFields,
} from "#/features/osteopathy/onboarding.form"
import { setOnboardingPasswordFn, submitOnboardingApplicationFn } from "#/features/osteopathy/onboarding.functions"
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
import { ArrowLeft, CheckIcon, Loading01Icon } from "@hugeicons/core-free-icons"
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
		title: "Professional background",
		description: "Tell patients and the directory how you study, practice, and serve people.",
		paths: ["careerStatus", "studentStage", "professionalRole", "practiceContext", "practiceModel", "primarySpecialization", "patientGroups"],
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

function OsteopathyOnboardingPage() {
	const navigate = useNavigate()
	const [currentStep, setCurrentStep] = useState(1)
	const stepperNavViewport = useRef<HTMLDivElement>(null)
	const [draftValues] = useState(readOnboardingDraft)
	const { data: session } = authClient.useSession()
	const [accountPassword, setAccountPassword] = useState("")
	const [otpSent, setOtpSent] = useState(false)
	const [accountVerified, setAccountVerified] = useState(false)
	const [accountError, setAccountError] = useState<string | null>(null)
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
		const activeStep = stepperNavViewport.current?.querySelector<HTMLElement>('[data-state="active"]')
		activeStep?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" })
	}, [currentStep])

	function setActiveStepNumber(errorPath: string) {
		const rootPath = errorPath.replace(/\[(\d+)\]/g, ".$1").split(".")[0]
		const stepIndex = steps.findIndex((step) =>
			step.paths.some((path) => path === rootPath),
		)

		if (stepIndex >= 0) {
			setCurrentStep(stepIndex + 1)
		}
	}

	function handleSubmitInvalid(errors: Record<string, string | string[]>) {
		const firstErrorPath = Object.keys(errors)[0]
		if (firstErrorPath) {
			setActiveStepNumber(firstErrorPath)
		}
	}

	async function submitWithOptionalSignup(data: InferFormShape<typeof onboardingFields>) {
		setAccountError(null)

		if (!session?.user) {
			const phoneNumber = String(data.accountPhoneNumber ?? "").trim()
			const code = String(data.accountOtp ?? "").trim()

			if (!phoneNumber) {
				setAccountError("Mobile number is required to create your account.")
				return
			}

			if (!accountPassword || accountPassword.length < 8) {
				setAccountError("Password must be at least 8 characters.")
				return
			}

			try {
				if (!otpSent) {
					const result = await authClient.phoneNumber.sendOtp({ phoneNumber })
					if (result.error) {
						setAccountError(result.error.message || "Unable to send the verification code.")
						return
					}

					setOtpSent(true)
					setAccountError("Verification code sent. Enter it to continue.")
					return
				}

				if (!/^\d{6}$/.test(code)) {
					setAccountError("Enter the 6-digit verification code.")
					return
				}

				const verification = await authClient.phoneNumber.verify({
					phoneNumber,
					code,
					disableSession: false,
				})

				if (verification.error) {
					setAccountError(verification.error.message || "That verification code is not valid.")
					return
				}

				const nameResult = await authClient.updateUser({ name: String(data.fullName ?? "").trim() })
				if (nameResult.error) {
					setAccountError("Unable to save your name. Please try again.")
					return
				}

				await setOnboardingPasswordFn({ data: { newPassword: accountPassword } })
				setAccountVerified(true)
			} catch (err) {
				setAccountError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
				return
			}
		}

		await onSubmit(data)
	}

	return (
		<main className="page-wrap px-3 pb-8 pt-6 sm:px-4 sm:pb-12 sm:pt-10">
			<section className="island-shell mx-auto max-w-6xl rounded-none p-0 sm:rounded-2xl sm:p-8">
				<Button nativeButton={false} render={<Link to="/" />} type="button">
					<HugeiconsIcon icon={ArrowLeft} />
					Back to Homepage
				</Button>

				<h1 className="my-4 text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
					Apply to join the osteopathy directory
				</h1>

				<Form
					className="space-y-6 sm:space-y-8"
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
					onSubmit={submitWithOptionalSignup}
					onSubmitInvalid={handleSubmitInvalid}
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
								className="w-full space-y-6 sm:space-y-8"
							>
								<div ref={stepperNavViewport} className="min-w-0">
									<StepperNav className="flex w-full snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-1 sm:gap-3 sm:overflow-visible sm:pb-0 sm:snap-none">
									{steps.map((step, index) => (
										<StepperItem
											key={step.title}
											step={index + 1}
											className="relative min-w-32 shrink-0 snap-center items-start sm:min-w-0 sm:flex-1 sm:shrink"
										>
											<StepperTrigger type="button" className="flex min-w-0 grow flex-col items-start justify-center gap-2.5 rounded-2xl px-0">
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
												<StepperSeparator className="absolute inset-x-0 inset-s-9 top-4 m-0 hidden group-data-[orientation=horizontal]/stepper-nav:w-[calc(100%-2rem)] group-data-[orientation=horizontal]/stepper-nav:flex-none sm:block" />
											)}
										</StepperItem>
									))}
									</StepperNav>
								</div>

								<StepperPanel className="text-sm">
									{steps.map((step, index) => (
										<StepperContent
											key={step.title}
											forceMount
											value={index + 1}
											className="rounded-none border-0 bg-background/70 p-0 sm:rounded-2xl sm:border sm:border-border/60 sm:p-6"
										>
												<div className="mb-4 sm:mb-5">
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
								<div className="rounded-none border-0 bg-background/70 p-0 sm:rounded-2xl sm:border sm:border-border/60 sm:p-5">
									<p className="mb-3 text-sm font-semibold text-foreground">Verify your mobile number and create your account</p>
									<div className="grid gap-3 sm:grid-cols-2">
										<div className="sm:col-span-2"><Render path="accountPhoneNumber" className="flex gap-y-4" /></div>
										<div className="sm:col-span-2"><Render path="accountOtp" className="flex gap-y-4" /></div>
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
									</div>
									{otpSent ? <p className="mt-3 text-xs text-muted-foreground">For this temporary setup, use verification code 123456.</p> : null}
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
											{isPending ? "Submitting..." : session?.user ? "Submit application" : otpSent && !accountVerified ? "Verify mobile & create account" : "Send verification code"}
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
