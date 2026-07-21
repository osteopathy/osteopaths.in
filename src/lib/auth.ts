import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { anonymous } from 'better-auth/plugins/anonymous';
import { organization } from 'better-auth/plugins/organization';
import { eq } from 'drizzle-orm';
import {
	userTable,
	userSessionTable,
	accountTable,
	verificationTable,
	organizationTable,
	organizationMemberTable,
	organizationInvitationTable,
	organizationTeamTable,
	organizationTeamMemberTable,
	serviceProviderTable,
	userApplicationTable,
} from '#/db/schema';
import { db } from "#/db"


/**
 * better-auth's Drizzle adapter looks up `schema[modelName]` by exact key, not
 * by the underlying SQL table name — so this mapping's keys must match the
 * `modelName`s configured below, whatever the Drizzle export names are.
 */
const authSchema = {
	user: userTable,
	user_session: userSessionTable,
	user_account: accountTable,
	user_verification: verificationTable,
	organization: organizationTable,
	organization_member: organizationMemberTable,
	organization_invitation: organizationInvitationTable,
	organization_team: organizationTeamTable,
	organization_team_member: organizationTeamMemberTable
};

const ORIGIN = process.env.BETTER_AUTH_URL!;
const BETTER_AUTH_SECRET = process.env.BETTER_AUTH_SECRET!;

export const auth = betterAuth({
	baseURL: ORIGIN,
	secret: BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, { provider: 'sqlite', schema: authSchema }),
	emailAndPassword: { enabled: true },
	user: {
		modelName: "user"
	},
	session: {
		modelName: "user_session",
		fields: {
			userId: "userId", // userId
		},
	},
	verification: {
		modelName: "user_verification",
	},
	account: {
		modelName: "user_account",
		fields: {
			userId: "userId", // user_id
		}
	},
	plugins: [
		anonymous({
			onLinkAccount: async ({ anonymousUser, newUser }) => {
				const anonymousUserId = anonymousUser.user.id;
				const newUserId = newUser.user.id;

				if (!anonymousUserId || !newUserId || anonymousUserId === newUserId) {
					return;
				}

				await db.transaction(async (tx) => {
					await tx
						.update(userApplicationTable)
						.set({ userId: newUserId, email: newUser.user.email })
						.where(eq(userApplicationTable.userId, anonymousUserId));

					await tx
						.update(serviceProviderTable)
						.set({ userId: newUserId })
						.where(eq(serviceProviderTable.userId, anonymousUserId));

					await tx
						.update(organizationMemberTable)
						.set({ userId: newUserId })
						.where(eq(organizationMemberTable.userId, anonymousUserId));

					await tx
						.update(organizationTeamMemberTable)
						.set({ userId: newUserId })
						.where(eq(organizationTeamMemberTable.userId, anonymousUserId));
				});
			},
		}),
		organization({
			teams: { enabled: true },
			schema: {
				organization: { modelName: 'organization' },
				member: { modelName: 'organization_member' },
				invitation: { modelName: 'organization_invitation' },
				team: { modelName: 'organization_team' },
				teamMember: { modelName: 'organization_team_member' }
			}
		}),
		tanstackStartCookies() // make sure this is the last plugin in the array
	]
});
