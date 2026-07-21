export type OnboardingStatusValue = "pending" | "under-review" | "approved" | "rejected";

export type OnboardingStatusResponse = {
	userId: string;
	hasApplication: boolean;
	application: null | {
		id: string;
		status: OnboardingStatusValue;
		reviewNotes: string | null;
		reviewedAt: number | null;
		createdAt: number;
	};
};

export type SubmitOnboardingInput = {
	fullName: string;
	placeName?: string;
	email: string;
	description?: string;
	address: {
		street: string;
		country: string;
		state: string;
		city: string;
		postalCode?: string;
	};
	supportPhone: string;
	supportEmail: string;
	whatsappNumber?: string;
	yearsOfExperience?: number;
	services?: Array<{
		name: string;
		description?: string;
	}>;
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
