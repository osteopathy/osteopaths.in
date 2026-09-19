import "dotenv/config";
import { and, eq } from "drizzle-orm";
import { db } from "../src/db";
import {
	organizationTable,
	organizationTeamTable,
	serviceAuditLogTable,
	serviceSpecializationTable,
	serviceStatDefinitionTable,
	serviceTable,
	userTable,
} from "../src/db/schema";
import { resolveTransition, slugify } from "../src/features/admin/services/lifecycle";
import type { ApplicationReviewMode } from "../src/db/schema";

/**
 * Stands up a SECOND (or third, or Nth) Service vertical for local/dev
 * acceptance testing — e.g. the "photography" walkthrough in
 * `.plan/maps/multi-service-platform-impl/tickets/06-walkthrough.md`.
 *
 * Deliberately NOT a change to `scripts/seed-default.ts`: that script is
 * fully hardcoded to osteopathy + one default org (constants, no CLI args)
 * and is the "bring an empty database up to the app's original single-
 * Service baseline" script. This one is for adding an ADDITIONAL Service on
 * top of whatever already exists, parameterized so it isn't tied to
 * "photography" specifically.
 *
 * Mirrors the transaction shape of `createService` /
 * `addServiceSpecialization` / `addServiceStatDefinition` /
 * `transitionServiceStatus` in
 * `src/features/admin/services/server.ts` (organization + team + Service
 * row + audit log, all in one transaction; specializations/stats/activation
 * each their own audited step) rather than reinventing that shape. Those
 * functions themselves aren't called directly because every one of them
 * starts with `requireAdmin(headers)`, which needs a real signed-in admin
 * HTTP session — not something a one-off Node script has. Standing up a fake
 * `Headers`/session for a script is more fragile than it's worth, so this
 * talks to the database directly instead, exactly the way `seed-default.ts`
 * already does. The audit rows this writes are attributed to a real admin
 * user resolved from the database below, so the Service's audit trail in
 * `/admin/services/$id` reads the same as if an admin had clicked through
 * the UI.
 *
 * Usage:
 *   npx tsx scripts/seed-second-service.ts --slug photography --name Photography \
 *     --description "Photographers and studios." \
 *     --admin-email admin@example.com \
 *     --specialization wedding:"Wedding Photography" \
 *     --specialization portrait:"Portrait Photography" \
 *     --stat shoots_completed:"Shoots completed" \
 *     --review-mode manual \
 *     --activate
 *
 * All flags but `--slug`/`--name` are optional — see DEFAULTS below for what
 * a bare `npx tsx scripts/seed-second-service.ts` (no flags at all) creates:
 * a "Photography" Service, as a ready-made example for the ticket 06
 * walkthrough. Every value is still fully overridable via flags, so this is
 * NOT hardcoded to photography — it's a reusable "stand up any second
 * Service" script that happens to default to that example.
 */

type SeedConfig = {
	name: string;
	slug: string;
	description: string;
	reviewMode: ApplicationReviewMode;
	activate: boolean;
	adminEmail: string | null;
	specializations: Array<{ key: string; label: string }>;
	stats: Array<{ key: string; label: string }>;
};

const DEFAULTS: SeedConfig = {
	name: "Photography",
	slug: "photography",
	description: "Photographers and studios offering shoots, prints, and albums.",
	reviewMode: "manual",
	activate: false,
	adminEmail: null,
	specializations: [
		{ key: "wedding_photography", label: "Wedding Photography" },
		{ key: "portrait_photography", label: "Portrait Photography" },
	],
	stats: [{ key: "shoots_completed", label: "Shoots completed" }],
};

function parsePairArg(value: string, flag: string): { key: string; label: string } {
	const separatorIndex = value.indexOf(":");
	if (separatorIndex === -1) {
		throw new Error(`--${flag} expects "key:Label" (got "${value}").`);
	}
	const key = value.slice(0, separatorIndex).trim();
	const label = value.slice(separatorIndex + 1).trim();
	if (!key || !label) {
		throw new Error(`--${flag} expects a non-empty "key:Label" (got "${value}").`);
	}
	return { key, label };
}

function parseArgs(argv: string[]): SeedConfig {
	const config: SeedConfig = {
		...DEFAULTS,
		specializations: [...DEFAULTS.specializations],
		stats: [...DEFAULTS.stats],
	};

	let specializationsExplicit = false;
	let statsExplicit = false;

	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		const next = () => {
			i += 1;
			const val = argv[i];
			if (val === undefined) throw new Error(`${arg} expects a value.`);
			return val;
		};

		switch (arg) {
			case "--name":
				config.name = next();
				break;
			case "--slug":
				config.slug = slugify(next());
				break;
			case "--description":
				config.description = next();
				break;
			case "--review-mode": {
				const mode = next();
				if (mode !== "manual" && mode !== "auto_approve") {
					throw new Error(`--review-mode must be "manual" or "auto_approve" (got "${mode}").`);
				}
				config.reviewMode = mode;
				break;
			}
			case "--activate":
				config.activate = true;
				break;
			case "--admin-email":
				config.adminEmail = next();
				break;
			case "--specialization": {
				if (!specializationsExplicit) {
					config.specializations = [];
					specializationsExplicit = true;
				}
				config.specializations.push(parsePairArg(next(), "specialization"));
				break;
			}
			case "--stat": {
				if (!statsExplicit) {
					config.stats = [];
					statsExplicit = true;
				}
				config.stats.push(parsePairArg(next(), "stat"));
				break;
			}
			case "--help":
			case "-h":
				console.log(
					"Usage: npx tsx scripts/seed-second-service.ts [--name Name] [--slug slug] [--description text] " +
						'[--review-mode manual|auto_approve] [--activate] [--admin-email you@example.com] ' +
						'[--specialization key:"Label"]... [--stat key:"Label"]...',
				);
				process.exit(0);
				break;
			default:
				throw new Error(`Unknown argument "${arg}". Run with --help for usage.`);
		}
	}

	// Slug defaults from DEFAULTS.slug, but if only --name was passed, derive
	// the slug from it rather than silently keeping the unrelated default.
	const slugWasDefaulted = config.slug === DEFAULTS.slug;
	if (slugWasDefaulted && config.name !== DEFAULTS.name) {
		config.slug = slugify(config.name);
	}

	return config;
}

async function resolveAdminActor(adminEmail: string | null) {
	if (adminEmail) {
		const user = await db.query.userTable.findFirst({
			where: eq(userTable.email, adminEmail),
			columns: { id: true, email: true, role: true },
		});
		if (!user) {
			throw new Error(`No user found with email "${adminEmail}".`);
		}
		if (user.role !== "admin") {
			throw new Error(`User "${adminEmail}" exists but does not have the "admin" role.`);
		}
		return user;
	}

	const anyAdmin = await db.query.userTable.findFirst({
		where: eq(userTable.role, "admin"),
		columns: { id: true, email: true, role: true },
	});
	if (!anyAdmin) {
		throw new Error(
			"No admin user found in the database. Promote a user to role='admin' first, or pass --admin-email for one that already is.",
		);
	}
	return anyAdmin;
}

async function seedSecondService(config: SeedConfig) {
	const admin = await resolveAdminActor(config.adminEmail);

	const { serviceId, created } = await db.transaction(async (tx) => {
		const existingService = await tx.query.serviceTable.findFirst({
			where: eq(serviceTable.slug, config.slug),
		});
		if (existingService) {
			console.log(
				`A Service with slug "${config.slug}" already exists (id=${existingService.id}, status=${existingService.status}). Skipping creation; will still apply --specialization/--stat/--activate below.`,
			);
			return { serviceId: existingService.id, created: false };
		}

		const existingOrg = await tx.query.organizationTable.findFirst({
			where: eq(organizationTable.slug, config.slug),
		});
		if (existingOrg) {
			throw new Error(`An organization with slug "${config.slug}" already exists but no Service does — inconsistent state, resolve manually.`);
		}

		const [organization] = await tx
			.insert(organizationTable)
			.values({ name: config.name, slug: config.slug, createdAt: new Date() })
			.returning();
		if (!organization) throw new Error("Unable to create the Service's organization.");

		const [team] = await tx
			.insert(organizationTeamTable)
			.values({ name: config.name, organizationId: organization.id, createdAt: new Date() })
			.returning();
		if (!team) throw new Error("Unable to create the Service's default team.");

		const [service] = await tx
			.insert(serviceTable)
			.values({
				name: config.name,
				slug: config.slug,
				description: config.description,
				organizationId: organization.id,
				status: "draft",
				applicationReviewMode: config.reviewMode,
			})
			.returning();
		if (!service) throw new Error("Unable to create the Service.");

		await tx.insert(serviceAuditLogTable).values({
			actorUserId: admin.id,
			serviceId: service.id,
			action: "create",
			beforeStatus: null,
			afterStatus: "draft",
		});

		console.log(`Created Service "${config.name}" (slug=${config.slug}, id=${service.id}) in status "draft".`);
		return { serviceId: service.id, created: true };
	});

	for (const specialization of config.specializations) {
		const key = slugify(specialization.key);
		const existing = await db.query.serviceSpecializationTable.findFirst({
			where: and(eq(serviceSpecializationTable.serviceId, serviceId), eq(serviceSpecializationTable.key, key)),
		});
		if (existing) {
			console.log(`Specialization "${key}" already exists — skipping.`);
			continue;
		}
		await db.transaction(async (tx) => {
			await tx.insert(serviceSpecializationTable).values({
				serviceId,
				key,
				label: specialization.label,
				sortOrder: 0,
			});
			await tx.insert(serviceAuditLogTable).values({
				actorUserId: admin.id,
				serviceId,
				action: "update",
			});
		});
		console.log(`Added specialization "${specialization.label}" (${key}).`);
	}

	for (const stat of config.stats) {
		const key = slugify(stat.key);
		const existing = await db.query.serviceStatDefinitionTable.findFirst({
			where: and(eq(serviceStatDefinitionTable.serviceId, serviceId), eq(serviceStatDefinitionTable.key, key)),
		});
		if (existing) {
			console.log(`Stat definition "${key}" already exists — skipping.`);
			continue;
		}
		await db.transaction(async (tx) => {
			await tx.insert(serviceStatDefinitionTable).values({
				serviceId,
				key,
				label: stat.label,
				sortOrder: 0,
			});
			await tx.insert(serviceAuditLogTable).values({
				actorUserId: admin.id,
				serviceId,
				action: "update",
			});
		});
		console.log(`Added stat definition "${stat.label}" (${key}).`);
	}

	if (config.activate) {
		await db.transaction(async (tx) => {
			const service = await tx.query.serviceTable.findFirst({ where: eq(serviceTable.id, serviceId) });
			if (!service) throw new Error("Service disappeared mid-script.");

			const { nextStatus, auditAction } = resolveTransition("activate", service.status);
			await tx.update(serviceTable).set({ status: nextStatus }).where(eq(serviceTable.id, serviceId));
			await tx.insert(serviceAuditLogTable).values({
				actorUserId: admin.id,
				serviceId,
				action: auditAction,
				beforeStatus: service.status,
				afterStatus: nextStatus,
			});
			console.log(`Activated Service (status: ${service.status} -> ${nextStatus}).`);
		});
	}

	console.log(
		created
			? `Done. Service "${config.name}" is ready at slug "${config.slug}" (status: ${config.activate ? "active" : "draft — activate it from /admin/services or pass --activate"}).`
			: `Done. Existing Service "${config.name}" (slug "${config.slug}") was updated in place.`,
	);
}

const config = parseArgs(process.argv.slice(2));
seedSecondService(config).catch((error) => {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
});
