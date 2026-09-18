import "dotenv/config";
import { and, eq } from "drizzle-orm";
import { db } from "../src/db";
import {
	organizationMemberTable,
	organizationTable,
	organizationTeamMemberTable,
	organizationTeamTable,
	serviceTable,
	serviceStatDefinitionTable,
	userTable,
} from "../src/db/schema";

const DEFAULT_ORGANIZATION_NAME = "Default Organization";
const DEFAULT_ORGANIZATION_SLUG = "default";
const OSTEOPATHY_SERVICE_NAME = "Osteopathy";
const OSTEOPATHY_SERVICE_SLUG = "osteopathy";
const OSTEOPATHY_SERVICE_DESCRIPTION = "Osteopathy practitioners and clinics.";
const OSTEOPATHY_TEAM_NAME = "Osteopathy";
const DEFAULT_USER_EMAIL = "s@gmail.com";

async function seedDefault() {
	await db.transaction(async (tx) => {
		let organization = await tx.query.organizationTable.findFirst({
			where: eq(organizationTable.slug, DEFAULT_ORGANIZATION_SLUG),
		});

		if (!organization) {
			organization = (await tx
				.insert(organizationTable)
				.values({
					name: DEFAULT_ORGANIZATION_NAME,
					slug: DEFAULT_ORGANIZATION_SLUG,
					createdAt: new Date(),
				})
				.returning())[0];
		}

		if (!organization) {
			throw new Error("Unable to create the default organization.");
		}

		let service = await tx.query.serviceTable.findFirst({
			where: eq(serviceTable.slug, OSTEOPATHY_SERVICE_SLUG),
			columns: { id: true, organizationId: true },
		});

		if (!service) {
			service = (await tx
				.insert(serviceTable)
				.values({
					name: OSTEOPATHY_SERVICE_NAME,
					slug: OSTEOPATHY_SERVICE_SLUG,
					description: OSTEOPATHY_SERVICE_DESCRIPTION,
					organizationId: organization.id,
					// Osteopathy's real-world onboarding behavior today is "every
					// application auto-approves" (there is no manual review step
					// live yet) — seed it explicitly so a fresh database never
					// regresses to the new "manual" default and gets stuck.
					applicationReviewMode: "auto_approve",
					createdAt: new Date(),
				})
				.returning({ id: serviceTable.id, organizationId: serviceTable.organizationId }))[0];
		}

		if (!service) {
			throw new Error("Unable to create the osteopathy service.");
		}

		if (service.organizationId && service.organizationId !== organization.id) {
			throw new Error("Osteopathy is already linked to a different organization.");
		}

		if (!service.organizationId) {
			await tx
				.update(serviceTable)
				.set({ organizationId: organization.id })
				.where(eq(serviceTable.id, service.id));
		}

		const patientsTreatedDefinition = await tx.query.serviceStatDefinitionTable.findFirst({
			where: and(
				eq(serviceStatDefinitionTable.serviceId, service.id),
				eq(serviceStatDefinitionTable.key, "patients_treated"),
			),
		});
		if (!patientsTreatedDefinition) {
			await tx.insert(serviceStatDefinitionTable).values({
				id: "osteopathy_patients_treated",
				serviceId: service.id,
				key: "patients_treated",
				label: "Patients treated",
				description: "The total number of patients treated to date.",
				sortOrder: 0,
				createdAt: new Date(),
			});
		}

		let team = await tx.query.organizationTeamTable.findFirst({
			where: and(
				eq(organizationTeamTable.organizationId, organization.id),
				eq(organizationTeamTable.name, OSTEOPATHY_TEAM_NAME),
			),
		});

		if (!team) {
			team = (await tx
				.insert(organizationTeamTable)
				.values({
					name: OSTEOPATHY_TEAM_NAME,
					organizationId: organization.id,
					createdAt: new Date(),
				})
				.returning())[0];
		}

		if (!team) {
			throw new Error("Unable to create the osteopathy team.");
		}

		const user = await tx.query.userTable.findFirst({
			where: eq(userTable.email, DEFAULT_USER_EMAIL),
			columns: { id: true, email: true },
		});

		if (user) {
			const organizationMember = await tx.query.organizationMemberTable.findFirst({
				where: and(
					eq(organizationMemberTable.organizationId, organization.id),
					eq(organizationMemberTable.userId, user.id),
				),
			});

			if (!organizationMember) {
				await tx.insert(organizationMemberTable).values({
					organizationId: organization.id,
					userId: user.id,
					role: "member",
					createdAt: new Date(),
				});
			}

			const teamMember = await tx.query.organizationTeamMemberTable.findFirst({
				where: and(
					eq(organizationTeamMemberTable.teamId, team.id),
					eq(organizationTeamMemberTable.userId, user.id),
				),
			});

			if (!teamMember) {
				await tx.insert(organizationTeamMemberTable).values({
					teamId: team.id,
					userId: user.id,
					createdAt: new Date(),
				});
			}

			console.log(`Assigned ${user.email} to ${DEFAULT_ORGANIZATION_NAME} / ${OSTEOPATHY_TEAM_NAME}.`);
		} else {
			console.log(`Created ${DEFAULT_ORGANIZATION_NAME} / ${OSTEOPATHY_TEAM_NAME}. ${DEFAULT_USER_EMAIL} does not exist yet.`);
		}
	});
}

seedDefault().catch((error) => {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
});
