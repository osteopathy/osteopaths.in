import type { SelectItem } from "#/components/form/config";

const GEO_API = "https://countriesnow.space/api/v0.1/countries";

function toItems(names: string[]): SelectItem[] {
	return [...new Set(names)].sort().map((name) => ({ label: name, value: name }));
}

export async function fetchCountries(): Promise<SelectItem[]> {
	const res = await fetch(`${GEO_API}/positions`);
	const { data } = await res.json();
	return toItems(data.map((c: { name: string }) => c.name));
}

export async function fetchStates(country: string): Promise<SelectItem[]> {
	if (!country) return [];
	const res = await fetch(`${GEO_API}/states/q?${new URLSearchParams({ country })}`);
	const { data } = await res.json();
	return toItems((data?.states ?? []).map((s: { name: string }) => s.name));
}

export async function fetchCities(country: string, state: string): Promise<SelectItem[]> {
	if (!country || !state) return [];
	const res = await fetch(`${GEO_API}/state/cities/q?${new URLSearchParams({ country, state })}`);
	const { data } = await res.json();
	return toItems(data ?? []);
}
