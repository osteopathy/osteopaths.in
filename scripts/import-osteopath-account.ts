import "dotenv/config";
import { createClient, type InArgs } from "@libsql/client";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { hashPassword } from "better-auth/crypto";

type LegacyApplication = {
	id: string;
	user_id: string;
	type: string;
	support_phone: string | null;
	credentials: string;
	clinic_name: string | null;
	clinic_street: string | null;
	years_of_experience: string | number | null;
	opens_at: string | null;
	closes_at: string | null;
	services: string;
	social_links: string;
	status: "pending" | "under-review" | "approved" | "rejected";
	created_at: string | number | null;
	description: string | null;
	support_email: string | null;
	patients_treated: string | number | null;
	testimonials: string;
	username: string | null;
	booking_link: string | null;
	google_map_link: string | null;
	video_testimonials: string;
	clinic_city: string | null;
	clinic_state: string | null;
	clinic_postal_code: string | null;
	clinic_country: string | null;
	working_days: string;
	is_public: string | number | boolean | null;
	schedule: string | null;
	consent: string | number | boolean | null;
	whatsapp_number: string | null;
};

type LegacyService = {
	name: string;
	description?: string;
	duration?: string | number;
	price?: string | number;
	currency?: string;
};

type LegacySchedule = {
	timezone?: string;
	weekly?: Record<string, Array<{ start?: string; end?: string }>>;
	bufferBefore?: number;
	bufferAfter?: number;
};

type Args = {
	sourcePath: string;
	recordQuery: string;
	userId: string;
	email: string;
	phoneNumber: string;
	password: string;
};

function getFlag(argv: string[], flag: string) {
	const index = argv.indexOf(flag);
	const value = argv[index + 1];
	if (index === -1 || !value || value.startsWith("--")) {
		return "";
	}
	return value;
}

function parseArgs(argv: string[]): Args {
	const sourcePath = resolve(getFlag(argv, "--file") || "scripts/user_application.json");
	const recordQuery = (getFlag(argv, "--record-id") || getFlag(argv, "--name") || argv.find((arg) => !arg.startsWith("--")) || "").trim().toLowerCase();
	const userId = getFlag(argv, "--user-id").trim();
	const email = getFlag(argv, "--email").trim().toLowerCase();
	const phoneNumber = (getFlag(argv, "--phone-number") || "").trim();
	const password = getFlag(argv, "--password");

	if (!recordQuery) throw new Error("Provide --record-id or --name to select a legacy application.");
	if (!phoneNumber) throw new Error("Provide --phone-number.");
	if (!password || password.length < 8) throw new Error("Provide --password with at least 8 characters.");

	return { sourcePath, recordQuery, userId, email, phoneNumber, password };
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not set");

const client = createClient({
	url: databaseUrl,
	authToken: process.env.DATABASE_AUTH_TOKEN
});

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function id() {
	const bytes = randomBytes(10);
	return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

function json<T>(value: string | null | undefined, fallback: T): T {
	if (!value) return fallback;
	try {
		return JSON.parse(value) as T;
	} catch {
		throw new Error(`Invalid JSON in legacy application: ${value.slice(0, 80)}`);
	}
}

function text(value: string | null | undefined, fallback = "") {
	return value?.trim() || fallback;
}

function number(value: string | number | null | undefined, fallback: number) {
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : fallback;
}

function bool(value: string | number | boolean | null | undefined, fallback: boolean) {
	if (value === true || value === 1 || value === "1" || value === "true") return true;
	if (value === false || value === 0 || value === "0" || value === "false") return false;
	return fallback;
}

function normalizeTimezone(value: string | undefined) {
	return value === "Asia/Calcutta" ? "Asia/Kolkata" : text(value, "Asia/Kolkata");
}

function slugify(value: string) {
	return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "osteopath";
}

function durationMinutes(value: string | number | undefined) {
	if (typeof value === "number") return value;
	const match = value?.match(/\d+/);
	return match ? Number(match[0]) : 45;
}

const weekdayMap: Record<string, string> = {
	monday: "Mon",
	tuesday: "Tue",
	wednesday: "Wed",
	thursday: "Thu",
	friday: "Fri",
	saturday: "Sat",
	sunday: "Sun",
	mon: "Mon",
	tue: "Tue",
	wed: "Wed",
	thu: "Thu",
	fri: "Fri",
	sat: "Sat",
	sun: "Sun"
};

const args = parseArgs(process.argv.slice(2));
const sourcePath = args.sourcePath;
const nameQuery = args.recordQuery;
const applications = JSON.parse(await readFile(sourcePath, "utf8")) as LegacyApplication[];
const source = applications.find((application) =>
	JSON.stringify(application).toLowerCase().includes(nameQuery)
);

if (!source) throw new Error(`No legacy application matched "${nameQuery}".`);
if (source.type !== "osteopath") throw new Error(`Unsupported application type "${source.type}".`);

const userId = args.userId || source.user_id;
const user = await client.execute({
	sql: `SELECT "id", "name", "email" FROM "user" WHERE "id" = ? LIMIT 1`,
	args: [userId]
});
const userEmail = args.email || text(source.support_email, String(user.rows[0]?.email ?? ""));
if (user.rows.length === 0 && !userEmail) {
	throw new Error(`Legacy application ${source.id} has no email for creating user ${userId}.`);
}
if (!userEmail || !userEmail.includes("@")) throw new Error("Provide a valid email with --email.");

const emailOwner = await client.execute({
	sql: `SELECT "id" FROM "user" WHERE lower("email") = lower(?) AND "id" <> ? LIMIT 1`,
	args: [userEmail, userId]
});
if (emailOwner.rows.length > 0) throw new Error(`Email ${userEmail} is already used by user ${emailOwner.rows[0]?.id}.`);

const service = await client.execute({
	sql: `SELECT "id", "organization_id" FROM "service" WHERE "slug" = 'osteopathy' LIMIT 1`,
	args: []
});
const serviceId = String(service.rows[0]?.id ?? "");
const organizationId = String(service.rows[0]?.organization_id ?? "");
if (!serviceId || !organizationId) throw new Error("Osteopathy service or organization is not configured.");

const existing = await client.execute({
	sql: `SELECT
		(SELECT "id" FROM "user_application" WHERE "user_id" = ? AND "service_id" = ? LIMIT 1) AS "application_id",
		(SELECT "id" FROM "service_provider" WHERE "user_id" = ? AND "service_id" = ? LIMIT 1) AS "provider_id"`,
	args: [userId, serviceId, userId, serviceId]
});
const existingApplicationId = existing.rows[0]?.application_id;
const existingProviderId = existing.rows[0]?.provider_id;
if (existingApplicationId || existingProviderId) {
	console.log(`Already imported ${source.id}: application=${existingApplicationId ?? "missing"} provider=${existingProviderId ?? "missing"}`);
	await client.close();
	process.exit(0);
}

const existingCredential = await client.execute({
	sql: `SELECT "id" FROM "user_account" WHERE "user_id" = ? AND "provider_id" = 'credential' LIMIT 1`,
	args: [userId]
});
if (existingCredential.rows.length > 0) {
	throw new Error(`User ${userId} already has a credential account; refusing to overwrite it.`);
}

const existingUsernames = await client.execute({
	sql: `SELECT "username" FROM "service_provider" WHERE "username" = ? OR "username" LIKE ?`,
	args: [text(source.username, slugify(text(source.clinic_name, "osteopath"))), `${slugify(text(source.username, "osteopath"))}-%`]
});
const requestedUsername = slugify(text(source.username, text(source.clinic_name, "osteopath")));
const usedUsernames = new Set(existingUsernames.rows.map((row) => String(row.username)));
let username = requestedUsername;
let suffix = 2;
while (usedUsernames.has(username)) username = `${requestedUsername}-${suffix++}`;

const services = json<LegacyService[]>(source.services, []);
const schedule = json<LegacySchedule>(source.schedule, {});
const weekly = schedule.weekly ?? {};
const timezone = normalizeTimezone(schedule.timezone);
const opensAt = text(source.opens_at, "09:00");
const closesAt = text(source.closes_at, "17:00");
const workingDays = Object.keys(weekly)
	.filter((day) => Array.isArray(weekly[day]) && weekly[day].length > 0)
	.map((day) => weekdayMap[day.toLowerCase()])
	.filter((day): day is string => Boolean(day));
const normalizedWorkingDays = workingDays.length > 0
	? Array.from(new Set(workingDays))
	: json<string[]>(source.working_days, ["Mon", "Tue", "Wed", "Thu", "Fri"]);
const providerId = id();
const applicationId = id();
const locationId = id();
const now = Date.now();
const street = text(source.clinic_street, "Address not provided");
const city = text(source.clinic_city, "City not provided");
const state = text(source.clinic_state, "State not provided");
const country = text(source.clinic_country, "India");
const phone = args.phoneNumber;
const email = userEmail;
const applicationStatus = source.status === "approved" ? "approved" : source.status;
const passwordHash = await hashPassword(args.password);

const displayApplication = {
	source: {
		id: source.id,
	userId,
		status: source.status,
		type: source.type
	},
	profile: {
		name: text(source.clinic_name, text(source.username, "Osteopath")),
		username,
		email,
		phone,
		description: source.description,
		yearsOfExperience: number(source.years_of_experience, 1),
		patientsTreated: number(source.patients_treated, 500)
	},
	practice: {
		name: text(source.clinic_name, "Primary practice"),
		address: {
			street,
			city,
			state,
			postalCode: source.clinic_postal_code,
			country
		}
	},
	availability: {
		timezone,
		opensAt,
		closesAt,
		workingDays: normalizedWorkingDays,
		weekly
	},
	services,
	defaults: {
		careerStatus: "solo_practice",
		professionalRole: "practicing_osteopath",
		practiceContext: "solo_private_practice",
		practiceModel: "solo",
		patientsTreated: number(source.patients_treated, 500),
		consent: bool(source.consent, true),
		status: applicationStatus
	}
};

console.log(JSON.stringify(displayApplication, null, 2));
const readline = createInterface({ input, output });
const answer = (await readline.question("Proceed to add this osteopath? [Y/N] ")).trim().toLowerCase();
readline.close();
if (answer !== "y" && answer !== "yes") {
	console.log("Import cancelled.");
	await client.close();
	process.exit(0);
}

const statements: Array<{ sql: string; args: InArgs }> = [
	...(user.rows.length > 0 && args.email && String(user.rows[0]?.email) !== email
		? [{
			sql: `UPDATE "user" SET "email" = ?, "updated_at" = ? WHERE "id" = ?`,
			args: [email, now, userId]
		}]
		: []),
	...(user.rows.length === 0
		? [{
			sql: `INSERT INTO "user" (
				"id", "name", "email", "phone", "email_verified", "status", "role", "created_at", "updated_at"
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
			args: [
				userId, text(source.clinic_name, text(source.username, "Osteopath")), email, phone,
				true, "verified", "service_provider", now, now
			]
		}]
		: []),
	{
		sql: `INSERT INTO "user_account" (
			"id", "account_id", "provider_id", "user_id", "password", "created_at", "updated_at"
		) VALUES (?, ?, 'credential', ?, ?, ?, ?)`,
		args: [id(), userId, userId, passwordHash, now, now]
	},
	{
		sql: `INSERT INTO "user_application" (
			"id", "user_id", "service_id", "service_provider_id", "full_name", "email", "phone",
			"username", "description", "credentials", "years_of_experience", "clinic_name",
			"clinic_street", "clinic_city", "clinic_state", "clinic_postal_code", "clinic_country",
			"support_phone", "whatsapp_number", "support_email", "patients_treated", "booking_link",
			"google_map_link", "timezone", "buffer_before_minutes", "buffer_after_minutes",
			"weekly_availability", "social_links", "testimonials", "video_testimonials",
			"services_offered", "status", "reviewed_at", "review_notes", "consent", "created_at", "updated_at"
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		args: [
			applicationId, userId, serviceId, null, text(source.clinic_name, text(source.username, "Osteopath")),
			email, phone, username, source.description, JSON.stringify(json(source.credentials, [])), number(source.years_of_experience, 1),
			source.clinic_name, street, city, state, source.clinic_postal_code, country, phone, source.whatsapp_number,
			email, number(source.patients_treated, 500), source.booking_link, source.google_map_link, timezone,
			number(schedule.bufferBefore, 0), number(schedule.bufferAfter, 0), JSON.stringify(weekly), JSON.stringify(json(source.social_links, [])),
			JSON.stringify(json(source.testimonials, [])), JSON.stringify(json(source.video_testimonials, [])), JSON.stringify(services), applicationStatus,
			applicationStatus === "approved" ? now : null, applicationStatus === "approved" ? "Imported from legacy user_application export." : null,
			bool(source.consent, true), now, now
		]
	},
	{
		sql: `INSERT INTO "service_provider" (
			"id", "user_id", "service_id", "username", "is_public", "description", "place_name",
			"career_status", "professional_role", "practice_context", "practice_model", "patient_groups",
			"street", "city", "state", "postal_code", "country", "support_phone", "whatsapp_number",
			"support_email", "years_of_experience", "booking_link", "google_map_link", "timezone",
			"buffer_before_minutes", "buffer_after_minutes", "opens_at", "closes_at", "working_days",
			"status", "created_at", "updated_at"
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		args: [
			providerId, userId, serviceId, username, bool(source.is_public, true), source.description,
			source.clinic_name, "solo_practice", "practicing_osteopath", "solo_private_practice", "solo", JSON.stringify([]),
			street, city, state, source.clinic_postal_code, country, phone, source.whatsapp_number, email,
			number(source.years_of_experience, 1), source.booking_link, source.google_map_link, timezone,
			number(schedule.bufferBefore, 0), number(schedule.bufferAfter, 0), opensAt, closesAt, JSON.stringify(normalizedWorkingDays),
			"active", now, now
		]
	}
];

statements.push({
	sql: `INSERT INTO "service_provider_practice_location" (
		"id", "service_provider_id", "name", "street", "city", "state", "postal_code", "country",
		"support_phone", "google_map_link", "is_primary", "is_active", "created_at", "updated_at"
	) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
	args: [
		locationId, providerId, text(source.clinic_name, "Primary practice"), street, city, state,
		source.clinic_postal_code, country, phone, source.google_map_link, true, true, now, now
	]
});

for (const [index, serviceOffering] of services.entries()) {
	const offeringId = id();
	statements.push({
		sql: `INSERT INTO "service_provider_offering" (
			"id", "service_provider_id", "name", "description", "duration_minutes", "price", "currency", "sort_order", "created_at", "updated_at"
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		args: [
			offeringId, providerId, text(serviceOffering.name, "Osteopathy consultation"), serviceOffering.description ?? null,
			durationMinutes(serviceOffering.duration), number(serviceOffering.price, 3000), text(serviceOffering.currency, "INR"),
			index, now, now
		]
	});
	statements.push({
		sql: `INSERT INTO "service_provider_location_offering" ("id", "location_id", "offering_id", "created_at", "updated_at")
			VALUES (?, ?, ?, ?, ?)`,
		args: [id(), locationId, offeringId, now, now]
	});
}

for (const [day, ranges] of Object.entries(weekly)) {
	const weekday = weekdayMap[day.toLowerCase()];
	if (!weekday) continue;
	for (const range of ranges) {
		const startTime = text(range.start, opensAt);
		const endTime = text(range.end, closesAt);
		statements.push({
			sql: `INSERT INTO "service_provider_weekly_hours" (
				"id", "service_provider_id", "location_id", "weekday", "start_time", "end_time", "created_at", "updated_at"
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
			args: [id(), providerId, locationId, weekday, startTime, endTime, now, now]
		});
	}
}

statements.push(
	{
		sql: `UPDATE "user_application" SET "service_provider_id" = ? WHERE "id" = ?`,
		args: [providerId, applicationId]
	},
	{
		sql: `INSERT INTO "organization_member" ("id", "organization_id", "user_id", "role", "created_at")
			SELECT ?, ?, ?, 'member', ?
			WHERE NOT EXISTS (
				SELECT 1 FROM "organization_member" WHERE "organization_id" = ? AND "user_id" = ?
			)`,
		args: [id(), organizationId, userId, now, organizationId, userId]
	},
	{
		sql: `INSERT INTO "organization_team_member" ("id", "team_id", "user_id", "created_at")
			SELECT ?, "id", ?, ? FROM "organization_team"
			WHERE "organization_id" = ? AND "name" = 'Osteopathy'
			AND NOT EXISTS (
				SELECT 1 FROM "organization_team_member" AS existing
				WHERE existing."team_id" = "organization_team"."id" AND existing."user_id" = ?
			) LIMIT 1`,
		args: [id(), userId, now, organizationId, userId]
	}
);

await client.batch(statements, "write");
console.log(`Imported ${source.id} for ${text(source.clinic_name, username)}: application=${applicationId} provider=${providerId}`);
await client.close();
