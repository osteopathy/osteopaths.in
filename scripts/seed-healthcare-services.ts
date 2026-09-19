import "dotenv/config";
import { and, eq } from "drizzle-orm";
import { db } from "../src/db";
import {
	organizationTable,
	organizationTeamTable,
	serviceAuditLogTable,
	serviceCommunityMembershipTable,
	serviceProviderTable,
	serviceSpecializationTable,
	serviceTable,
	userTable,
} from "../src/db/schema";
import { resolveTransition, slugify } from "../src/features/admin/services/lifecycle";

/**
 * Stands up FOUR new healthcare Services (Physiotherapy, Naturopathy,
 * Acupuncture & Guasha Therapy, Craniosacral Therapy), each with a handful
 * of predefined Specializations and 3-4 placeholder providers, so the
 * multi-Service hub/directory has real, browsable content beyond osteopathy
 * + photography. Does NOT touch either of those two existing Services.
 *
 * Mirrors `scripts/seed-second-service.ts`'s shape for the Service itself
 * (organization + team + Service row + audit log, transactional, resolved
 * against a real admin user for audit attribution, idempotent via
 * existing-row checks) rather than reinventing it, but is deliberately NOT
 * parameterized the same way — this script's whole point is the fixed set
 * of four Services below, not a reusable "create any one Service" tool.
 * Unlike that script, this one also seeds placeholder providers, since a
 * healthcare-flavored hub with zero real providers under each Service isn't
 * a useful acceptance fixture.
 *
 * Every provider row here bypasses the real onboarding flow
 * (`src/features/osteopathy/onboarding.server.ts`'s `createServiceProviderProfile`)
 * entirely — there's no application to approve, no session, no auth
 * account. It replicates only the subset of inserts a directory listing
 * actually needs: a bare `userTable` row (to satisfy `service_provider.
 * user_id`'s foreign key — NOT a real login; no `account`/session rows are
 * created, so nobody can sign in as these placeholders), the
 * `service_provider` row itself (`status: "active"`, `visibilityType:
 * "public"` so it's actually visible in directories/the hub preview), and a
 * `service_community_membership` row (mirroring what
 * `createServiceProviderProfile` does the instant a provider row exists).
 * Offerings/credentials/testimonials/weekly-hours are intentionally skipped
 * — none of those are read by `getOsteopathDirectory` or the new hub
 * provider-preview query.
 *
 * Usage:
 *   npx tsx scripts/seed-healthcare-services.ts [--admin-email you@example.com] [--dry-run]
 *
 * `--dry-run` performs every read needed to compute an accurate plan (what
 * already exists vs. what would be created) but issues zero writes — safe
 * to run against a real database to preview before committing to it.
 */

type SpecializationSeed = {
	key: string;
	label: string;
	description: string;
};

type ProviderSeed = {
	name: string;
	username: string;
	email: string;
	placeName: string;
	city: string;
	state: string;
	yearsOfExperience: number;
	supportPhone: string;
};

type ServiceSeed = {
	name: string;
	slug: string;
	description: string;
	specializations: SpecializationSeed[];
	providers: ProviderSeed[];
};

/**
 * Specialization-to-Service distribution reasoning (the task's "these were
 * originally scoped as wellness/bodywork add-ons rather than standalone
 * Services — split them across Physiotherapy and Naturopathy by whichever
 * is the closer real-world fit" call):
 *
 * - Nadi Pariksha (Ayurvedic pulse diagnosis) -> Naturopathy. It's a
 *   diagnostic method rooted in traditional/alternative medicine, not a
 *   mechanical rehab technique — fits Naturopathy's diagnostic angle.
 * - Marma Therapy (Ayurvedic vital-point therapy) -> Naturopathy. Energy/
 *   pressure-point bodywork from the same traditional-medicine family as
 *   naturopathy's other modalities.
 * - Foot Reflexology -> Naturopathy. A wellness/bodywork modality, not a
 *   clinical rehab technique.
 * - Hilot Massage (traditional Filipino massage) -> Naturopathy. Same
 *   reasoning as reflexology — traditional wellness bodywork.
 * - Muscle Release Massage (myofascial/soft-tissue release) -> Physiotherapy.
 *   Unlike the other four, this is a mechanical soft-tissue technique
 *   physiotherapists actually use clinically for rehab/recovery, not a
 *   traditional/wellness modality — closer fit to physiotherapy's angle.
 *
 * Physiotherapy and Craniosacral/Acupuncture also get a couple of
 * additional, obviously-on-brand specializations beyond that shared pool so
 * each Service doesn't look sparse (sensible defaults, per the ticket).
 */
const SERVICES: ServiceSeed[] = [
	{
		name: "Physiotherapy",
		slug: "physiotherapy",
		description: "Physiotherapy practitioners and clinics.",
		specializations: [
			{
				key: "muscle_release_massage",
				label: "Muscle Release Massage",
				description: "Myofascial/soft-tissue release technique used clinically for rehab and recovery.",
			},
			{
				key: "sports_physiotherapy",
				label: "Sports Physiotherapy",
				description: "Injury prevention, treatment, and performance rehab for athletes.",
			},
			{
				key: "post_surgical_rehabilitation",
				label: "Post-Surgical Rehabilitation",
				description: "Structured recovery programs following orthopedic or other surgery.",
			},
		],
		providers: [
			{
				name: "Dr. Ananya Rao",
				username: "hc-ananya-rao-physio",
				email: "ananya.rao.physio@healthcare-seed.invalid",
				placeName: "Ananya Physiotherapy & Rehab",
				city: "Bengaluru",
				state: "Karnataka",
				yearsOfExperience: 9,
				supportPhone: "+91 90001 10001",
			},
			{
				name: "Dr. Rohan Mehta",
				username: "hc-rohan-mehta-physio",
				email: "rohan.mehta.physio@healthcare-seed.invalid",
				placeName: "Mehta Physio Clinic",
				city: "Pune",
				state: "Maharashtra",
				yearsOfExperience: 12,
				supportPhone: "+91 90001 10002",
			},
			{
				name: "Dr. Kavita Nair",
				username: "hc-kavita-nair-physio",
				email: "kavita.nair.physio@healthcare-seed.invalid",
				placeName: "Nair Wellness Physiotherapy",
				city: "Kochi",
				state: "Kerala",
				yearsOfExperience: 6,
				supportPhone: "+91 90001 10003",
			},
			{
				name: "Dr. Arjun Khanna",
				username: "hc-arjun-khanna-physio",
				email: "arjun.khanna.physio@healthcare-seed.invalid",
				placeName: "Khanna Sports Physio Center",
				city: "Delhi",
				state: "Delhi",
				yearsOfExperience: 15,
				supportPhone: "+91 90001 10004",
			},
		],
	},
	{
		name: "Naturopathy",
		slug: "naturopathy",
		description: "Naturopathy practitioners and clinics.",
		specializations: [
			{
				key: "nadi_pariksha",
				label: "Nadi Pariksha",
				description: "Traditional Ayurvedic pulse diagnosis used to assess a patient's constitution and imbalance.",
			},
			{
				key: "marma_therapy",
				label: "Marma Therapy",
				description: "Ayurvedic vital-point (marma) stimulation therapy for energy flow and healing.",
			},
			{
				key: "foot_reflexology",
				label: "Foot Reflexology",
				description: "Pressure-point foot massage believed to promote healing in corresponding body areas.",
			},
			{
				key: "hilot_massage",
				label: "Hilot Massage",
				description: "Traditional Filipino healing massage combining bodywork with holistic diagnosis.",
			},
		],
		providers: [
			{
				name: "Dr. Meera Iyer",
				username: "hc-meera-iyer-naturo",
				email: "meera.iyer.naturo@healthcare-seed.invalid",
				placeName: "Iyer Naturopathy & Yoga Center",
				city: "Coimbatore",
				state: "Tamil Nadu",
				yearsOfExperience: 11,
				supportPhone: "+91 90002 20001",
			},
			{
				name: "Dr. Suresh Pillai",
				username: "hc-suresh-pillai-naturo",
				email: "suresh.pillai.naturo@healthcare-seed.invalid",
				placeName: "Pillai Naturopathy Clinic",
				city: "Thiruvananthapuram",
				state: "Kerala",
				yearsOfExperience: 18,
				supportPhone: "+91 90002 20002",
			},
			{
				name: "Dr. Priya Deshmukh",
				username: "hc-priya-deshmukh-naturo",
				email: "priya.deshmukh.naturo@healthcare-seed.invalid",
				placeName: "Deshmukh Wellness Naturopathy",
				city: "Nagpur",
				state: "Maharashtra",
				yearsOfExperience: 7,
				supportPhone: "+91 90002 20003",
			},
		],
	},
	{
		name: "Acupuncture & Guasha Therapy",
		slug: "acupuncture-guasha-therapy",
		description: "Acupuncture and guasha therapy practitioners.",
		specializations: [
			{ key: "acupuncture", label: "Acupuncture", description: "Fine-needle stimulation of specific body points for pain relief and wellness." },
			{ key: "guasha_therapy", label: "Guasha Therapy", description: "Scraping therapy used to relieve muscle tension and improve circulation." },
			{ key: "cupping_therapy", label: "Cupping Therapy", description: "Suction-cup therapy often paired with acupuncture for muscle recovery." },
		],
		providers: [
			{
				name: "Dr. Neha Kapoor",
				username: "hc-neha-kapoor-acugua",
				email: "neha.kapoor.acugua@healthcare-seed.invalid",
				placeName: "Kapoor Acupuncture & Guasha Clinic",
				city: "Mumbai",
				state: "Maharashtra",
				yearsOfExperience: 10,
				supportPhone: "+91 90003 30001",
			},
			{
				name: "Dr. Vikram Solanki",
				username: "hc-vikram-solanki-acugua",
				email: "vikram.solanki.acugua@healthcare-seed.invalid",
				placeName: "Solanki Acupuncture Center",
				city: "Ahmedabad",
				state: "Gujarat",
				yearsOfExperience: 14,
				supportPhone: "+91 90003 30002",
			},
			{
				name: "Dr. Anjali Bhatt",
				username: "hc-anjali-bhatt-acugua",
				email: "anjali.bhatt.acugua@healthcare-seed.invalid",
				placeName: "Bhatt Guasha & Acupuncture Studio",
				city: "Jaipur",
				state: "Rajasthan",
				yearsOfExperience: 5,
				supportPhone: "+91 90003 30003",
			},
		],
	},
	{
		name: "Craniosacral Therapy",
		slug: "craniosacral-therapy",
		description: "Craniosacral therapy (CST) practitioners.",
		specializations: [
			{ key: "craniosacral_therapy", label: "Craniosacral Therapy (CST)", description: "Gentle hands-on technique to release tension in the craniosacral system." },
			{ key: "somatoemotional_release", label: "SomatoEmotional Release", description: "CST-adjacent technique addressing stored emotional tension held in the body." },
			{ key: "visceral_manipulation", label: "Visceral Manipulation", description: "Gentle manual therapy targeting mobility of internal organs." },
		],
		providers: [
			{
				name: "Dr. Ritu Chawla",
				username: "hc-ritu-chawla-cst",
				email: "ritu.chawla.cst@healthcare-seed.invalid",
				placeName: "Chawla Craniosacral Therapy Center",
				city: "Chandigarh",
				state: "Chandigarh",
				yearsOfExperience: 8,
				supportPhone: "+91 90004 40001",
			},
			{
				name: "Dr. Sanjay Menon",
				username: "hc-sanjay-menon-cst",
				email: "sanjay.menon.cst@healthcare-seed.invalid",
				placeName: "Menon CST Clinic",
				city: "Chennai",
				state: "Tamil Nadu",
				yearsOfExperience: 13,
				supportPhone: "+91 90004 40002",
			},
			{
				name: "Dr. Divya Saxena",
				username: "hc-divya-saxena-cst",
				email: "divya.saxena.cst@healthcare-seed.invalid",
				placeName: "Saxena Craniosacral Wellness",
				city: "Lucknow",
				state: "Uttar Pradesh",
				yearsOfExperience: 4,
				supportPhone: "+91 90004 40003",
			},
		],
	},
];

type Flags = {
	dryRun: boolean;
	adminEmail: string | null;
};

function parseArgs(argv: string[]): Flags {
	const flags: Flags = { dryRun: false, adminEmail: null };
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		switch (arg) {
			case "--dry-run":
				flags.dryRun = true;
				break;
			case "--admin-email": {
				i += 1;
				const val = argv[i];
				if (val === undefined) throw new Error("--admin-email expects a value.");
				flags.adminEmail = val;
				break;
			}
			case "--help":
			case "-h":
				console.log(
					"Usage: npx tsx scripts/seed-healthcare-services.ts [--admin-email you@example.com] [--dry-run]\n\n" +
						"Creates Physiotherapy, Naturopathy, Acupuncture & Guasha Therapy, and Craniosacral Therapy as\n" +
						"active Services, each with predefined Specializations and 3-4 placeholder providers.\n" +
						"--dry-run reads current state and logs the plan without writing anything.",
				);
				process.exit(0);
				break;
			default:
				throw new Error(`Unknown argument "${arg}". Run with --help for usage.`);
		}
	}
	return flags;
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

async function seedService(seed: ServiceSeed, admin: { id: string; email: string }, dryRun: boolean) {
	console.log(`\n=== ${seed.name} (slug=${seed.slug}) ===`);

	let existingService = await db.query.serviceTable.findFirst({
		where: eq(serviceTable.slug, seed.slug),
	});

	let serviceId: string;

	if (existingService) {
		console.log(`Service already exists (id=${existingService.id}, status=${existingService.status}). Skipping creation.`);
		serviceId = existingService.id;
	} else if (dryRun) {
		console.log(`[dry-run] Would create organization+team+Service "${seed.name}" (slug=${seed.slug}) in status "draft", then activate it.`);
		serviceId = `dry-run-${seed.slug}`;
	} else {
		const existingOrg = await db.query.organizationTable.findFirst({
			where: eq(organizationTable.slug, seed.slug),
		});
		if (existingOrg) {
			throw new Error(`An organization with slug "${seed.slug}" already exists but no Service does — inconsistent state, resolve manually.`);
		}

		const created = await db.transaction(async (tx) => {
			const [organization] = await tx
				.insert(organizationTable)
				.values({ name: seed.name, slug: seed.slug, createdAt: new Date() })
				.returning();
			if (!organization) throw new Error(`Unable to create the organization for "${seed.name}".`);

			const [team] = await tx
				.insert(organizationTeamTable)
				.values({ name: seed.name, organizationId: organization.id, createdAt: new Date() })
				.returning();
			if (!team) throw new Error(`Unable to create the team for "${seed.name}".`);

			const [service] = await tx
				.insert(serviceTable)
				.values({
					name: seed.name,
					slug: seed.slug,
					description: seed.description,
					organizationId: organization.id,
					status: "draft",
					applicationReviewMode: "manual",
				})
				.returning();
			if (!service) throw new Error(`Unable to create the Service "${seed.name}".`);

			await tx.insert(serviceAuditLogTable).values({
				actorUserId: admin.id,
				serviceId: service.id,
				action: "create",
				beforeStatus: null,
				afterStatus: "draft",
			});

			return service;
		});

		console.log(`Created Service "${seed.name}" (id=${created.id}) in status "draft".`);
		serviceId = created.id;
		existingService = created;
	}

	// Specializations.
	for (const specialization of seed.specializations) {
		const key = slugify(specialization.key);
		if (dryRun) {
			const existing = existingService
				? await db.query.serviceSpecializationTable.findFirst({
						where: and(eq(serviceSpecializationTable.serviceId, serviceId), eq(serviceSpecializationTable.key, key)),
					})
				: null;
			if (existing) {
				console.log(`Specialization "${key}" already exists — would skip.`);
			} else {
				console.log(`[dry-run] Would add specialization "${specialization.label}" (${key}).`);
			}
			continue;
		}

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
				description: specialization.description,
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

	// Activation — always, per this script's brief (these are all
	// pre-planned, unlike seed-second-service.ts's opt-in `--activate`).
	if (dryRun) {
		if (existingService && existingService.status !== "active" && existingService.status !== "draft") {
			console.log(`[dry-run] Would activate Service (status: ${existingService.status} -> active).`);
		} else if (existingService && existingService.status === "active") {
			console.log(`Service already active — would skip activation.`);
		} else {
			console.log(`[dry-run] Would activate Service (status: draft -> active).`);
		}
	} else {
		await db.transaction(async (tx) => {
			const service = await tx.query.serviceTable.findFirst({ where: eq(serviceTable.id, serviceId) });
			if (!service) throw new Error("Service disappeared mid-script.");
			if (service.status === "active") {
				console.log("Service already active — skipping activation.");
				return;
			}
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

	// Placeholder providers.
	for (const provider of seed.providers) {
		const existingProvider = await db.query.serviceProviderTable.findFirst({
			where: eq(serviceProviderTable.username, provider.username),
		});
		if (existingProvider) {
			console.log(`Provider "@${provider.username}" already exists — skipping.`);
			continue;
		}

		if (dryRun) {
			console.log(
				`[dry-run] Would create user+service_provider+community-membership for "@${provider.username}" ` +
					`(${provider.name}, ${provider.placeName}, ${provider.city}, ${provider.state}).`,
			);
			continue;
		}

		await db.transaction(async (tx) => {
			const existingUser = await tx.query.userTable.findFirst({ where: eq(userTable.email, provider.email) });
			let userId: string;
			if (existingUser) {
				userId = existingUser.id;
			} else {
				const [user] = await tx
					.insert(userTable)
					.values({
						name: provider.name,
						email: provider.email,
						role: "service_provider",
						emailVerified: false,
						isAnonymous: false,
					})
					.returning({ id: userTable.id });
				if (!user) throw new Error(`Unable to create the placeholder user for "${provider.name}".`);
				userId = user.id;
			}

			const [serviceProvider] = await tx
				.insert(serviceProviderTable)
				.values({
					userId,
					serviceId,
					username: provider.username,
					visibilityType: "public",
					description: `${provider.placeName} — placeholder profile seeded for acceptance testing.`,
					placeName: provider.placeName,
					street: "123 Placeholder Road",
					city: provider.city,
					state: provider.state,
					postalCode: null,
					country: "India",
					supportPhone: provider.supportPhone,
					supportEmail: provider.email,
					yearsOfExperience: provider.yearsOfExperience,
					status: "active",
				})
				.returning({ id: serviceProviderTable.id });
			if (!serviceProvider) throw new Error(`Unable to create the service_provider row for "${provider.name}".`);

			await tx.insert(serviceCommunityMembershipTable).values({
				serviceId,
				userId,
				status: "active",
			});
		});

		console.log(`Created provider "@${provider.username}" (${provider.name}, ${provider.city}, ${provider.state}).`);
	}
}

async function seedHealthcareServices(flags: Flags) {
	const admin = await resolveAdminActor(flags.adminEmail);
	console.log(`Using admin actor: ${admin.email} (id=${admin.id})${flags.dryRun ? " — DRY RUN, no writes will be made" : ""}`);

	for (const seed of SERVICES) {
		await seedService(seed, admin, flags.dryRun);
	}

	console.log(flags.dryRun ? "\nDry run complete. No changes were written." : "\nDone.");
}

const flags = parseArgs(process.argv.slice(2));
seedHealthcareServices(flags).catch((error) => {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
});
