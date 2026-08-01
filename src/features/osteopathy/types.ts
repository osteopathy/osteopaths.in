export type OnboardingStatusValue = "pending" | "under-review" | "approved" | "rejected";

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

export type OsteopathDirectoryFilters = {
	q?: string;
	country?: string;
	state?: string;
	city?: string;
};

export type OsteopathDirectoryItem = {
	id: string;
	username: string;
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
};

export type OsteopathProfileResponse = {
	provider: {
		id: string;
		username: string;
		description: string | null;
		placeName: string | null;
		street: string | null;
		city: string | null;
		state: string | null;
		country: string | null;
		supportPhone: string | null;
		supportEmail: string | null;
		yearsOfExperience: number | null;
		rating: number | null;
		bookingLink: string | null;
		googleMapLink: string | null;
		opensAt: string | null;
		closesAt: string | null;
		workingDays: string[] | null;
	};
	offerings: Array<{
		id: string;
		name: string;
		description: string | null;
		durationMinutes: number;
		price: number;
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
};

export type MyOsteopathProfileResponse = {
	provider: {
		id: string;
		username: string;
		isPublic: boolean;
		placeName: string | null;
		description: string | null;
		profilePhotoUrl: string | null;
		street: string;
		city: string;
		state: string;
		postalCode: string | null;
		country: string;
		supportPhone: string;
		supportEmail: string;
		yearsOfExperience: number;
		bookingLink: string | null;
		googleMapLink: string | null;
		timezone: string;
		opensAt: string;
		closesAt: string;
		workingDays: string[];
		status: "pending" | "active" | "inactive" | "suspended";
	};
	offerings: Array<{
		id: string;
		name: string;
		description: string | null;
		durationMinutes: number;
		price: number;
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
	isPublic: boolean;
	placeName?: string;
	description?: string;
	profilePhotoUrl?: string;
	street: string;
	city: string;
	state: string;
	postalCode?: string;
	country: string;
	supportPhone: string;
	supportEmail: string;
	yearsOfExperience: number;
	bookingLink?: string;
	googleMapLink?: string;
	timezone: string;
	opensAt: string;
	closesAt: string;
	workingDays: string[];
};

export type UpdateMyOsteopathProfileResponse = {
	ok: true;
	provider: {
		id: string;
		username: string;
	};
};

export type ProviderProfileSummary = MyOsteopathProfileResponse["provider"];

export type UpdateProviderPublicDetailsInput = Omit<
	UpdateMyOsteopathProfileInput,
	"profilePhotoUrl"
>;

export type UpdateProviderProfilePhotoInput = {
	profilePhotoUrl?: string;
};
