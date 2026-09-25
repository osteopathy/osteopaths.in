import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useServerFn } from "@tanstack/react-start"
import Form from "#/components/form"
import { useFormServerMutation } from "#/components/form/use-form-server-mutation"
import {
	onboardingFields,
} from "#/features/osteopathy/onboarding.form"
import { getOnboardingFormConfigFn, getOnboardingPrefillFn, submitOnboardingApplicationFn } from "#/features/osteopathy/onboarding.functions"
import {
	OnboardingPhoneVerification,
	type VerifiedOnboardingPhone,
} from "#/features/osteopathy/onboarding-phone-verification"
import { getOnboardingStepIndex } from "#/features/osteopathy/onboarding-navigation"
import {
	applyOverridesToFields,
	filterVisibleSteps,
	resolveHiddenValues,
} from "#/features/osteopathy/onboarding-overrides"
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
import { ArrowLeft, ArrowLeft01Icon, ArrowRight01Icon, CheckIcon, Loading01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import type { InferFormShape } from "#/components/form/schema"

export const Route = createFileRoute("/$service/onboarding")({
	loader: ({ params }) => getOnboardingFormConfigFn({ data: { service: params.service } }),
	head: () => ({
		links: [{ rel: "preconnect", href: "https://verify.msg91.com" }],
	}),
	component: OsteopathyOnboardingPage,
})

const allSteps = [
	{
		title: "About you",
		description: "Help clients get to know you.",
		paths: ["photo", "gp1", "email", "description"],
	},
	{
		title: "Practice & experience",
		description: "Share your training and professional experience.",
		paths: ["careerStatus", "studentStage", "professionalRole", "practiceContext", "practiceModel", "primarySpecialization", "patientGroups"],
	},
	{
		title: "Practice location & contact",
		description: "Make it easy for clients to reach you.",
		paths: ["address", "grp1", "grp0", "grpWhatsapp"],
	},
	{
		title: "Availability & appointments",
		description: "Set when clients can book with you.",
		paths: ["availabilityMode", "simpleAvailability", "timezone", "weekly", "bufGr", "grp5"],
	},
	{
		title: "Services & online presence",
		description: "Show clients what you offer and where to find you.",
		paths: ["services", "testimonials", "videoTestimonials", "socialLinks"],
	},
	{
		title: "Qualifications & credentials",
		description: "Build trust with your professional credentials.",
		paths: ["credentials"],
	},
] as const

function onboardingDraftStorageKey(service: string) {
	return `lead-teacher:${service}:onboarding-draft`
}

function readOnboardingDraft(service: string): Record<string, unknown> {
	if (typeof window === "undefined") return {}
	try {
		const stored = window.localStorage.getItem(onboardingDraftStorageKey(service))
		return stored ? JSON.parse(stored) as Record<string, unknown> : {}
	} catch {
		return {}
	}
}

function OsteopathyOnboardingPage() {
	const { service } = Route.useParams()
	const navigate = useNavigate()
	const { serviceName, overrides } = Route.useLoaderData()
	const fields = useMemo(() => applyOverridesToFields(onboardingFields, overrides), [overrides])
	const steps = useMemo(() => filterVisibleSteps(allSteps, onboardingFields, overrides), [overrides])
	const [currentStep, setCurrentStep] = useState(1)
	const stepperNavViewport = useRef<HTMLDivElement>(null)
	const [storedDraft] = useState(() => readOnboardingDraft(service))
	// A saved draft must never resurrect a value for a field this Service now hides.
	const draftValues = useMemo(() => {
		const draft = { ...storedDraft }
		for (const key of Object.keys(overrides)) delete draft[key]
		return { ...draft, ...resolveHiddenValues(overrides) }
	}, [storedDraft, overrides])
	const { data: session } = authClient.useSession()
	const loadOnboardingPrefill = useServerFn(getOnboardingPrefillFn)
	// Prefills a second (or further) application's contact/location fields
	// from the User's existing approved provider profile in another Service —
	// form-UX convenience only, every field stays fully editable and this
	// never shortcuts review. Only meaningful once signed in, since an
	// anonymous applicant has no existing profile to prefill from yet.
	const { data: prefillData } = useQuery({
		queryKey: ["onboarding-prefill", service, session?.user?.id ?? null],
		queryFn: () => loadOnboardingPrefill({ data: { service } }),
		enabled: Boolean(session?.user?.id),
	})
	const prefillValues = prefillData
		? {
			...(prefillData.fullName ? { fullName: prefillData.fullName } : {}),
			...(prefillData.supportPhone ? { supportPhone: prefillData.supportPhone } : {}),
			...(prefillData.whatsappNumber ? { whatsappNumber: prefillData.whatsappNumber } : {}),
			...(prefillData.supportEmail ? { supportEmail: prefillData.supportEmail } : {}),
			...(prefillData.placeName ? { placeName: prefillData.placeName } : {}),
			...(prefillData.address
				? {
					address: {
						street: prefillData.address.street,
						city: prefillData.address.city,
						state: prefillData.address.state,
						postalCode: prefillData.address.postalCode ?? undefined,
						country: prefillData.address.country,
					},
				}
				: {}),
		}
		: {}
	// An application belongs to the signed-in account, so its email is that
	// account's and can't be edited here (the server enforces the same rule).
	// Applying with a different email means signing out first.
	const accountEmail = session?.user?.email
	const formFields = useMemo(
		() => accountEmail
			? {
				...fields,
				email: {
					...fields.email,
					disabled: true,
					description: "This application will be filed under your signed-in account. Sign out to apply with a different email address.",
				},
			} as unknown as typeof fields
			: fields,
		[fields, accountEmail],
	)
	const [accountPassword, setAccountPassword] = useState("")
	const [confirmPassword, setConfirmPassword] = useState("")
	const [accountError, setAccountError] = useState<string | null>(null)
	const [accountErrorField, setAccountErrorField] = useState<"password" | "confirmPassword" | "email" | null>(null)
	const accountPasswordRef = useRef<HTMLInputElement>(null)
	const confirmPasswordRef = useRef<HTMLInputElement>(null)
	const [verifiedPhone, setVerifiedPhone] = useState<VerifiedOnboardingPhone | null>(null)
	const [phoneError, setPhoneError] = useState<string | null>(null)
	const accountVerifiedPhone = session?.user?.phoneNumberVerified ? session.user.phoneNumber ?? null : null
	const phoneReady = Boolean(accountVerifiedPhone) || Boolean(verifiedPhone)
	const handlePhoneVerified = useCallback((value: VerifiedOnboardingPhone) => {
		setVerifiedPhone(value)
		setPhoneError(null)
	}, [])
	const handlePhoneCleared = useCallback(() => setVerifiedPhone(null), [])
	const { onSubmit, error, formErrors, isPending } = useFormServerMutation(
		submitOnboardingApplicationFn,
		{
			onSuccess: async (result) => {
				window.localStorage.removeItem(onboardingDraftStorageKey(service))
				// Only an auto-approved application has a provider profile to open.
				// A manual-review Service's application is still pending, so the
				// applicant lands on its status page instead of a dashboard for a
				// profile that doesn't exist yet.
				await navigate({
					to: result.application.status === "approved" ? "/$service/dashboard" : "/$service/onboarding-status",
					params: { service },
				})
			},
			onFormErrors: handleSubmitInvalid,
		}
	)

	useEffect(() => {
		const activeStep = stepperNavViewport.current?.querySelector<HTMLElement>('[data-state="active"]')
		activeStep?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" })
	}, [currentStep])

	function setActiveStepNumber(errorPath: string) {
		const stepIndex = getOnboardingStepIndex(errorPath, steps, onboardingFields)

		if (stepIndex >= 0) {
			setCurrentStep(stepIndex + 1)
		}
	}

	function handleSubmitInvalid(errors: Record<string, string | string[]>) {
		const firstErrorPath = Object.keys(errors)[0]
		if (firstErrorPath) {
			setActiveStepNumber(firstErrorPath)

			if (typeof window !== "undefined") {
				window.requestAnimationFrame(() => {
					const normalizedPath = firstErrorPath.replace(/\[(\d+)\]/g, ".$1")
					const field = document.getElementById(firstErrorPath)
						?? document.getElementById(normalizedPath)
						?? Array.from(document.querySelectorAll<HTMLElement>("[name]"))
							.find((element) => {
								const name = element.getAttribute("name")
								return name === firstErrorPath || name === normalizedPath
							})

					if (field) {
						field.scrollIntoView({ behavior: "smooth", block: "center" })
						field.focus({ preventScroll: true })
					}
				})
			}
		}
	}

	async function submitWithOptionalSignup(data: InferFormShape<typeof onboardingFields>) {
		setAccountError(null)
		setAccountErrorField(null)

		if (!phoneReady) {
			setPhoneError("Verify your official mobile number before submitting.")
			setCurrentStep(1)
			return
		}

		function focusAccountField(field: "password" | "confirmPassword" | "email") {
			setAccountErrorField(field)
			if (field === "email") {
				setActiveStepNumber("email")
			}
			window.requestAnimationFrame(() => {
				const element = field === "password"
					? accountPasswordRef.current
					: field === "confirmPassword"
						? confirmPasswordRef.current
						: document.getElementById("email")

				element?.focus()
			})
		}

		if (!session?.user) {
			if (!accountPassword || accountPassword.length < 8) {
				setAccountError("Password must be at least 8 characters.")
				focusAccountField("password")
				return
			}

			if (accountPassword !== confirmPassword) {
				setAccountError("Passwords do not match.")
				focusAccountField("confirmPassword")
				return
			}

			const signup = await authClient.signUp.email({
				name: String(data.fullName ?? "").trim(),
				email: String(data.email ?? "").trim(),
				password: accountPassword,
			})

			if (signup?.error) {
				setAccountError("Unable to create this account. Please use a different email address.")
				focusAccountField("email")
				return
			}
		}

		// Attach the verified mobile number to the account through better-auth's own
		// phoneNumber plugin (writes the correct phone/phoneVerified columns and
		// enforces uniqueness). Runs after signup so a session exists. If it fails -
		// including the MSG91 token having expired since step 1 - force a fresh
		// verification instead of submitting an application for an account whose
		// login number never got attached; on retry the session already exists, so
		// signup is skipped.
		if (!accountVerifiedPhone && verifiedPhone) {
			const attached = await authClient.phoneNumber.verify({
				phoneNumber: verifiedPhone.phone,
				code: verifiedPhone.accessToken,
				updatePhoneNumber: true,
			})

			if (attached?.error) {
				setVerifiedPhone(null)
				setPhoneError(
					attached.error.message === "Phone number already exists"
						? "This mobile number is already registered to another account. Use a different number."
						: "We couldn't confirm your mobile number. Please verify it again.",
				)
				setCurrentStep(1)
				return
			}
		}

		await onSubmit(data)
	}

	return (
		<main className="page-wrap px-3 pb-28 pt-6 sm:px-4 sm:pb-12 sm:pt-10">
			<section className="island-shell mx-auto max-w-6xl rounded-none p-0 sm:rounded-2xl sm:p-8">
				<Button nativeButton={false} render={<Link to="/" />} type="button">
					<HugeiconsIcon icon={ArrowLeft} />
					Back to Homepage
				</Button>

				<h1 className="my-4 text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
					Apply to join the {serviceName} directory
				</h1>

				<Form
					// Remounts once the prefill query resolves so tanstack-form
					// picks up the new defaultValues (its own defaultValues aren't
					// reactive after the initial mount). `draftValues` always wins
					// over prefill below, so an in-progress local draft is safe —
					// the only edge case is edits made in the brief window before
					// prefill resolves, which this remount would lose.
					key={`${prefillData ? "with-prefill" : "initial"}:${accountEmail ?? "anonymous"}`}
					className="space-y-6 sm:space-y-8"
					noValidate
					fields={formFields}
					defaultValues={{ ...prefillValues, ...draftValues, service, ...(accountEmail ? { email: accountEmail } : {}) }}
					onValuesChange={(values) => {
						try {
							window.localStorage.setItem(onboardingDraftStorageKey(service), JSON.stringify(values))
						} catch {
							// Draft persistence is best effort when storage is unavailable.
						}
					}}
					errors={accountErrorField === "email"
					? { ...formErrors, email: accountError ?? "This email could not be used." }
					: formErrors || undefined}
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
													<Fragment key={path}>
														{index === 0 && path === "email" ? (
															<OnboardingPhoneVerification
																accountVerifiedPhone={accountVerifiedPhone}
																verified={verifiedPhone}
																onVerified={handlePhoneVerified}
																onClear={handlePhoneCleared}
																error={phoneError}
															/>
														) : null}
														<div><Render path={path} className="flex gap-y-4" /></div>
													</Fragment>
												))}
											</div>
										</StepperContent>
									))}
								</StepperPanel>
							</Stepper>

							{!(currentStep < steps.length) && (!session?.user ? (
								<div className="rounded-none border-0 bg-background/70 p-0 sm:rounded-2xl sm:border sm:border-border/60 sm:p-5">
									<p className="mb-3 text-sm font-semibold text-foreground">Create your account to finish onboarding</p>
									<div className="grid gap-3 sm:grid-cols-2">
										<div className="space-y-1.5">
											<Label htmlFor="onboarding-password">Password</Label>
														<Input
															id="onboarding-password"
															ref={accountPasswordRef}
															type="password"
															value={accountPassword}
															onChange={(event) => setAccountPassword(event.currentTarget.value)}
															placeholder="Minimum 8 characters"
															autoComplete="new-password"
															aria-invalid={accountErrorField === "password" || accountErrorField === "confirmPassword"}
															disabled={isPending}
											/>
											</div>
										<div className="space-y-1.5">
											<Label htmlFor="onboarding-confirm-password">Confirm password</Label>
															<Input
																id="onboarding-confirm-password"
																ref={confirmPasswordRef}
																type="password"
																value={confirmPassword}
																onChange={(event) => setConfirmPassword(event.currentTarget.value)}
																placeholder="Repeat password"
																autoComplete="new-password"
																aria-invalid={accountErrorField === "confirmPassword" || accountErrorField === "password"}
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
			<div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-center gap-3 border-t border-border/70 bg-background/95 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur sm:static sm:justify-between sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none">
				<div className="mx-auto flex w-full max-w-md items-center justify-center gap-3 sm:mx-0 sm:w-auto sm:max-w-none">
					<Button
						type="button"
						className="min-w-0 flex-1 sm:flex-none"
										variant="outline"
										onClick={() => setCurrentStep((prev) => prev - 1)}
										disabled={currentStep === 1 || isPending}
									>
										<span className="inline-flex items-center gap-1 sm:hidden">
											<HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" aria-hidden="true" />
											Prev
										</span>
										<span className="hidden sm:inline">Previous</span>
									</Button>
									{currentStep < steps.length ? (
						<Button
							type="button"
							className="min-w-0 flex-1 sm:flex-none"
											onClick={(event) => {
												event.preventDefault()
												setCurrentStep((prev) => Math.min(prev + 1, steps.length))
											}}
											disabled={isPending || (currentStep === 1 && !phoneReady)}
										>
											<span className="inline-flex items-center gap-1 sm:hidden">
												Next
												<HugeiconsIcon icon={ArrowRight01Icon} className="size-4" aria-hidden="true" />
											</span>
											<span className="hidden sm:inline">Next</span>
										</Button>
									) : (
						<Button type="submit" className="min-w-0 flex-1 sm:flex-none" disabled={isPending}>
											<span className="inline-flex items-center gap-1 sm:hidden">
												{isPending ? "Submitting..." : "Submit"}
												{!isPending && <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" aria-hidden="true" />}
											</span>
											<span className="hidden sm:inline">
												{isPending ? "Submitting..." : session?.user ? "Submit application" : "Create account & submit application"}
											</span>
										</Button>
									)}
								</div>
								<Link to="/" className="hidden text-sm font-medium text-foreground underline sm:inline">
									Browse services
								</Link>
							</div>
						</>
					)}
				</Form>
			</section>
		</main>
	)
}
