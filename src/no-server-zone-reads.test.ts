import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Server code runs in UTC, in a different zone from the provider and from a
 * developer's laptop. A date or time read with the server's own zone is a bug
 * waiting for the right provider. Use the provider's zone instead:
 * `resolveProviderLocalDateTime`, `calendarDateInZone`, `startOfDayInZone`,
 * `parseAppointmentTime` (all in src/features/osteopathy).
 *
 * Browser code may use the browser's zone, so only server files are scanned.
 */
const SERVER_ZONE_READS = [
	/\.getHours\(/,
	/\.getMinutes\(/,
	/\.getDate\(/,
	/\.getDay\(/,
	/\.getMonth\(/,
	/\.getFullYear\(/,
	/\.setHours\(/,
	/\.setDate\(/,
	/\.toLocaleString\(/,
	/\.toLocaleDateString\(/,
	/\.toLocaleTimeString\(/,
];

/** Files allowed to break the rule, each with the reason. Keep this list empty if you can. */
const ALLOWED: Record<string, string> = {};

function isServerFile(path: string) {
	return /(\.server|\/server|\/functions)\.ts$/.test(path) && !/\.test\.ts$/.test(path);
}

function walk(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		return entry.isDirectory() ? walk(path) : [path];
	});
}

describe("server code does not read dates in the server's own zone", () => {
	const root = join(__dirname);
	const files = walk(root).filter((path) => isServerFile(path.replaceAll("\\", "/")));

	it("would catch the calls it is looking for", () => {
		const bad = ["d.getDate()", "value.getFullYear()", "x.setHours(12, 0, 0, 0)", "t.toLocaleString()", "d.getDay()"];
		for (const line of bad) expect(SERVER_ZONE_READS.some((pattern) => pattern.test(line))).toBe(true);
		const fine = ["d.getUTCDate()", "d.toISOString()", "Date.now()", "resolveProviderLocalDateTime(date, time, zone)"];
		for (const line of fine) expect(SERVER_ZONE_READS.some((pattern) => pattern.test(line))).toBe(false);
	});

	it("finds the server files it is meant to scan", () => {
		expect(files.length).toBeGreaterThan(20);
	});

	it("has none that call a local-zone date method", () => {
		const offenders = files.flatMap((file) => {
			const name = `src/${relative(root, file).replaceAll("\\", "/")}`;
			if (name in ALLOWED) return [];
			const source = readFileSync(file, "utf8");
			return SERVER_ZONE_READS.filter((pattern) => pattern.test(source)).map((pattern) => `${name}: ${pattern.source}`);
		});
		expect(offenders).toEqual([]);
	});
});
