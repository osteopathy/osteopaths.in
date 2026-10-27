/** The zone a provider is in until they choose another: Indian Standard Time (UTC+5:30, no daylight saving). */
export const DEFAULT_TIME_ZONE = "Asia/Calcutta";

/**
 * Names that mean the same zone as one a browser lists. Chrome lists India as
 * "Asia/Calcutta" and never "Asia/Kolkata", so a stored "Asia/Kolkata" would
 * match no option and a select would fall back to its first row (Africa/Abidjan).
 */
const ZONE_ALIASES: Record<string, string> = { "Asia/Kolkata": "Asia/Calcutta" };

/** The spelling of a zone that time zone selects list. */
export function normalizeTimeZone(value: string | null | undefined) {
	const zone = value?.trim();
	if (!zone) return DEFAULT_TIME_ZONE;
	return ZONE_ALIASES[zone] ?? zone;
}

/**
 * Every zone the runtime knows, as options for a time zone select. The default
 * and the zone already chosen are always among them, because a select cannot
 * show a value it has no option for.
 */
export function timeZoneOptions(current?: string | null, supported: () => string[] = () => Intl.supportedValuesOf("timeZone")) {
	let zones: string[];
	try {
		zones = supported();
	} catch {
		zones = ["UTC"];
	}
	const wanted = [DEFAULT_TIME_ZONE, normalizeTimeZone(current)];
	const missing = wanted.filter((zone, index) => !zones.includes(zone) && wanted.indexOf(zone) === index);
	return [...missing, ...zones].map((timeZone) => ({ value: timeZone, label: timeZone }));
}
