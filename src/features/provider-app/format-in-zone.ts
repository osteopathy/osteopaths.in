/**
 * A date and time as the provider's own clock shows it. The zone's short name
 * is added only when the browser is in a different zone, so a provider who is
 * travelling is not misled into reading someone else's 9:00 as theirs.
 */
export function formatDateTimeInZone(value: Date | number | string, timezone: string | undefined, browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
	const zone = timezone || browserZone;
	return new Intl.DateTimeFormat(undefined, {
		year: "numeric",
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
		timeZone: zone,
		...(zone !== browserZone ? { timeZoneName: "short" as const } : {}),
	}).format(new Date(value));
}
