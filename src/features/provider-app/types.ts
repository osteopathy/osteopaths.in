export const PROVIDER_APP_MODULES = [
	"clients",
	"offerings",
	"testimonials",
	"events",
	"articles",
	"availability",
	"inbox",
	"community",
	"notifications",
	"analytics",
	"public-details",
] as const;

export type ProviderAppModule = (typeof PROVIDER_APP_MODULES)[number];

export type ProviderAppPreference = readonly [
	ProviderAppModule,
	ProviderAppModule,
	ProviderAppModule,
];
