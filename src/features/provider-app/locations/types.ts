export type AppointmentLocationMode = "single" | "multiple";

export type PracticeLocation = {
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
	isActive: boolean;
	enabledOfferingIds: string[];
};

export type ScheduleWindow = ProviderScheduleWindow;

export type ProviderLocationSettings = {
	mode: AppointmentLocationMode;
	locations: PracticeLocation[];
	offerings: { id: string; name: string }[];
	weeklyWindows: ScheduleWindow[];
	dateOverrides: ScheduleWindow[];
	impactAlerts: { id: string; message: string; appointmentIds: string[]; hasConflicts: boolean; createdAt: Date }[];
};

export type PracticeLocationInput = Omit<PracticeLocation, "id" | "isPrimary" | "isActive" | "enabledOfferingIds"> & {
	id?: string;
	enabledOfferingIds: string[];
};
import type { ProviderScheduleWindow } from "#/features/osteopathy/types";
