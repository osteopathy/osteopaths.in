export type AnalyticsMetric =
	| { value: number; status: "ok" }
	| { value: null; status: "error"; errorCode: string };

export type ProviderAnalytics = {
	range: { from: string; to: string; timezone: string };
	bookingTrend: Array<{ label: string; value: number }>;
	metrics: {
		appointmentBookings: AnalyticsMetric;
		newClients: AnalyticsMetric;
		completedAppointments: AnalyticsMetric;
	};
};
