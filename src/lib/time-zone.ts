/** The zone a provider is in until they choose another: Indian Standard Time (UTC+5:30, no daylight saving). */
export const DEFAULT_TIME_ZONE = "Asia/Calcutta";

/**
 * Every zone the runtime knows, as options for a time zone select. The default
 * is always among them, because a browser may list India as "Asia/Kolkata" or
 * "Asia/Calcutta" and a select cannot show a value it has no option for.
 */
export function timeZoneOptions(supported: () => string[] = () => Intl.supportedValuesOf("timeZone")) {
	let zones: string[];
	try {
		zones = supported();
	} catch {
		zones = ["UTC"];
	}
	const withDefault = zones.includes(DEFAULT_TIME_ZONE) ? zones : [DEFAULT_TIME_ZONE, ...zones];
	return withDefault.map((timeZone) => ({ value: timeZone, label: timeZone }));
}
