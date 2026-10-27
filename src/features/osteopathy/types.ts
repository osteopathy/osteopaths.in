import type { PublicSocialLink } from "./public-social-links";

export type OnboardingStatusValue = "pending" | "under-review" | "approved" | "rejected";

export type ProviderApprovalMode = "auto_approve" | "manual_approval" | "smart_approval";
export type ProviderBookingVerificationMode = "otp_required" | "no_otp";
export type ProviderBookingDeliveryMode = "platform" | "wa_redirect" | "both";
export type ProviderBookingPaymentMode = "none" | "transfer_signal" | "platform_collect";
export type { ServiceProviderPaymentSettings as ProviderPaymentSettings } from "#/db/schema";
export type ProviderNotifyVia = "none" | "whatsapp" | "sms" | "email";
export type ProviderAvailabilityMode = "simple" | "weekly";
export type ProviderBookingPolicy = {
	maxAdvanceBookingDays: number | null;
	minimumBookingNoticeMinutes: number;
	maxBookingsPerDay: number | null;
};
export type UpdateProviderBookingPolicyInput = {
	maxAdvanceBookingDays?: number | null;
	minimumBookingNoticeMinutes?: number;
	maxBookingsPerDay?: number | null;
};
export type ProviderCareerStatus = "student" | "solo_practice" | "clinic_or_group" | "studying_and_practicing";
export type ProviderStudentStage = "entry_level" | "midway" | "final_year_internship" | "postgraduate_specialization" | "other";
export type ProviderProfessionalRole = "practicing_osteopath" | "clinic_owner" | "multi_location_leader" | "student" | "educator_trainer" | "retired_osteopath" | "other";
export type ProviderPracticeModel = "solo" | "team" | "both";
export type ProviderProfileVisibility = "public" | "unlisted" | "private";
export type ProviderWeeklyHour = {
	weekday: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
	startTime: string;
	endTime: string;
};

export type OnboardingStatusResponse = {
	userId: string;
	hasApplication: boolean;
	serviceProvider: null | {
		id: string;
		username: string;
		status: "pending" | "active" | "inactive" | "suspended";
	};
	application: null | {
		id: string;
		status: OnboardingStatusValue;
		reviewNotes: string | null;
		reviewedAt: number | null;
		createdAt: number;
	};
};

export type SubmitOnboardingResponse = {
	ok: true;
	application: {
		id: string;
		status: OnboardingStatusValue;
	};
};

export type OnboardingPrefillResponse = {
	fullName: string | null;
	email: string | null;
	supportPhone: string | null;
	whatsappNumber: string | null;
	supportEmail: string | null;
	placeName: string | null;
	address: {
		street: string;
		city: string;
		state: string;
		postalCode: string | null;
		country: string;
	} | null;
};

export type OsteopathDirectoryFilters = {
	q?: string;
	country?: string;
	state?: string;
	city?: string;
	page?: number;
	pageSize?: number;
};

export type OsteopathDirectoryItem = {
	id: string;
	username: string;
	profilePhotoUrl: string | null;
	description: string | null;
	placeName: string | null;
	city: string | null;
	state: string | null;
	country: string | null;
	yearsOfExperience: number | null;
	rating: number | null;
	opensAt: string | null;
	closesAt: string | null;
	workingDays: string[] | null;
};

export type OsteopathDirectoryResponse = {
	providers: OsteopathDirectoryItem[];
	page: number;
	pageSize: number;
	total: number;
	totalPages: number;
};

export type PublicProviderPageContent = {
	about: string | null;
	approach: string | null;
	faqs: Array<{
		question: string;
		answer: string;
	}>;
};

export type OsteopathProfileResponse = {
	provider: {
		id: string;
		serviceSlug: string;
		serviceName: string;
		username: string;
		visibilityType: ProviderProfileVisibility;
		profilePhotoUrl: string | null;
		description: string | null;
		placeName: string | null;
		street: string | null;
		city: string | null;
		state: string | null;
		country: string | null;
		supportPhone: string | null;
		whatsappNumber: string | null;
		supportEmail: string | null;
		yearsOfExperience: number | null;
		rating: number | null;
		bookingLink: string | null;
		googleMapLink: string | null;
		opensAt: string | null;
		closesAt: string | null;
		workingDays: string[] | null;
		timezone: string;
		approvalMode: ProviderApprovalMode;
		bookingVerificationMode: ProviderBookingVerificationMode;
		bookingDeliveryMode: ProviderBookingDeliveryMode;
	};
	stats: Array<{
		id: string;
		key: string;
		label: string;
		description: string | null;
		value: string | null;
	}>;
	/** The currently live provider-authored page-content revision, when present. */
	pageContent?: PublicProviderPageContent | null;
	locations: Array<{
		id: string;
		name: string;
		street: string;
		city: string;
		state: string;
		postalCode: string | null;
		country: string;
		supportPhone: string | null;
		googleMapLink: string | null;
		isPrimary: boolean;
	}>;
	offerings: Array<{
		id: string;
		name: string;
		description: string | null;
		durationMinutes: number;
		price: number;
		isPriceSharedByProvider: boolean;
		currency: string;
		sortOrder: number;
	}>;
	credentials: Array<{
		id: string;
		title: string;
		description: string | null;
		issuerName: string;
		evidenceUrl: string;
		isPublic: boolean;
		sortOrder: number;
	}>;
	testimonials: Array<{
		id: string;
		kind: "text" | "video";
		patientName: string;
		patientPhoto: string | null;
		message: string | null;
		videoUrl: string | null;
		sortOrder: number;
	}>;
	socialLinks: PublicSocialLink[];
	articles: Array<{
		id: string;
		slug: string;
		title: string;
		excerpt: string;
		coverImage: string | null;
		publishedAt: Date | null;
		readingTimeMinutes: number | null;
	}>;
	events: Array<{
		id: string;
		slug: string;
		title: string;
		description: string;
		eventType: string;
		format: "in-person" | "virtual" | "hybrid";
		startsAt: Date;
		endsAt: Date;
		timezone: string;
		venueName: string | null;
		isFree: boolean;
		price: number | null;
		currency: string | null;
	}>;
};

export type MyOsteopathProfileResponse = {
	provider: {
		id: string;
		username: string;
		visibilityType: ProviderProfileVisibility;
		placeName: string | null;
		description: string | null;
		careerStatus: ProviderCareerStatus | null;
		isStudying: boolean;
		isPracticing: boolean;
		studentStage: ProviderStudentStage | null;
		professionalRole: ProviderProfessionalRole | null;
		practiceContext: string | null;
		/** The chosen specializations, from the Service's own list. */
		specializationIds: string[];
		/** The Service's own lists, for the profile form's choices. */
		specializationOptions: Array<{ value: string; label: string }>;
		practiceSettingOptions: Array<{ value: string; label: string }>;
		practiceModel: ProviderPracticeModel | null;
		primarySpecialization: string | null;
		patientGroups: string[];
		profilePhotoUrl: string | null;
		street: string;
		city: string;
		state: string;
		postalCode: string | null;
		country: string;
		supportPhone: string;
		whatsappNumber: string | null;
		supportEmail: string;
		yearsOfExperience: number;
		bookingLink: string | null;
		googleMapLink: string | null;
		timezone: string;
		opensAt: string;
		closesAt: string;
		workingDays: string[];
		weeklyHours: ProviderWeeklyHour[];
		bookingPolicy: ProviderBookingPolicy;
		approvalMode: ProviderApprovalMode;
		bookingVerificationMode: ProviderBookingVerificationMode;
		bookingDeliveryMode: ProviderBookingDeliveryMode;
		bookingPaymentMode: ProviderBookingPaymentMode;
		isPaymentCollectionEnabled: boolean;
		paymentSettings: ProviderPaymentSettings;
		notifyVia: ProviderNotifyVia;
		status: "pending" | "active" | "inactive" | "suspended";
	};
	stats: ProviderStatValue[];
	offerings: Array<{
		id: string;
		name: string;
		description: string | null;
		durationMinutes: number;
		price: number;
		isPriceSharedByProvider: boolean;
		currency: string;
	}>;
	credentials: Array<{
		id: string;
		title: string;
		issuerName: string;
		evidenceUrl: string;
		isPublic: boolean;
	}>;
	testimonials: Array<{
		id: string;
		kind: "text" | "video";
		patientName: string;
	}>;
	socialLinks: Array<{
		id: string;
		platform: string;
		url: string;
	}>;
};

export type UpdateMyOsteopathProfileInput = {
	username: string;
	visibilityType: ProviderProfileVisibility;
	placeName?: string;
	description?: string;
	careerStatus?: ProviderCareerStatus | null;
	isStudying?: boolean;
	isPracticing?: boolean;
	studentStage?: ProviderStudentStage | null;
	professionalRole?: ProviderProfessionalRole | null;
	practiceContext?: string | null;
	specializationIds?: string[];
	practiceModel?: ProviderPracticeModel | null;
	primarySpecialization?: string;
	patientGroups?: string[];
	profilePhotoUrl?: string;
	street: string;
	city: string;
	state: string;
	postalCode?: string;
	country: string;
	supportPhone: string;
	whatsappNumber?: string;
	supportEmail: string;
	yearsOfExperience: number;
	bookingLink?: string;
	googleMapLink?: string;
	timezone: string;
	opensAt: string;
	closesAt: string;
	workingDays: string[];
	weeklyHours: ProviderWeeklyHour[];
	bookingPolicy?: UpdateProviderBookingPolicyInput;
	approvalMode: ProviderApprovalMode;
	bookingVerificationMode?: ProviderBookingVerificationMode;
	otpVerificationEnabled: boolean;
	bookingDeliveryMode: ProviderBookingDeliveryMode;
	bookingPaymentMode?: ProviderBookingPaymentMode;
	isPaymentCollectionEnabled: boolean;
	notifyVia: ProviderNotifyVia;
	patientsTreated?: string;
};

export type UpdateMyOsteopathProfileResponse = {
	ok: true;
	provider: {
		id: string;
		username: string;
	};
};

export type ProviderCredential = MyOsteopathProfileResponse["credentials"][number] & {
	description: string | null;
	issuerUrl: string | null;
	validFrom: number | null;
	validUntil: number | null;
	sortOrder: number;
};

export type ProviderProfileSummary = MyOsteopathProfileResponse["provider"] & {
	credentials: ProviderCredential[];
	stats: ProviderStatValue[];
};

export type UpdateProviderPublicDetailsInput = Omit<
	UpdateMyOsteopathProfileInput,
	"profilePhotoUrl" | "street" | "city" | "state" | "postalCode" | "country" | "timezone" | "opensAt" | "closesAt" | "workingDays" | "approvalMode" | "bookingVerificationMode" | "bookingDeliveryMode" | "bookingPaymentMode" | "isPaymentCollectionEnabled" | "notifyVia" | "bookingLink" | "whatsappNumber"
>;

export type ProviderStatValue = {
	id: string;
	key: string;
	label: string;
	description: string | null;
	value: string | null;
};

export type ProviderScheduleWindow = {
	id?: string;
	locationId: string;
	weekday?: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
	date?: string;
	startTime: string | null;
	endTime: string | null;
	disabled?: boolean;
};

export type UpdateProviderAvailabilityInput = Pick<UpdateMyOsteopathProfileInput, "timezone"> & {
	availabilityMode: ProviderAvailabilityMode;
	weeklyWindows: ProviderScheduleWindow[];
	dateOverrides: ProviderScheduleWindow[];
	bookingPolicy: UpdateProviderBookingPolicyInput;
};

export type UpdateProviderLocationInput = Pick<
	UpdateMyOsteopathProfileInput,
	"street" | "city" | "state" | "postalCode" | "country" | "googleMapLink"
>;

export type UpsertProviderCredentialInput = {
	id?: string;
	title: string;
	description?: string;
	issuerName: string;
	issuerUrl?: string;
	validFrom?: number | null;
	validUntil?: number | null;
	evidenceUrl: string;
	isPublic: boolean;
	sortOrder?: number;
};

export type UpdateProviderBookingInput = Pick<
	UpdateMyOsteopathProfileInput,
	"approvalMode" | "bookingDeliveryMode" | "notifyVia" | "bookingLink" | "bookingVerificationMode"
> & {
	otpVerificationEnabled: boolean;
	/** Used for both the WhatsApp booking handoff and, when notifyVia is "whatsapp", booking notifications. */
	whatsappNumber?: string;
};

export type UpdateProviderPaymentInput = Pick<
	UpdateMyOsteopathProfileInput,
	"bookingPaymentMode" | "isPaymentCollectionEnabled"
> & Partial<ProviderPaymentSettings>;

export type UpdateProviderProfilePhotoInput = {
	profilePhotoUrl?: string;
};
