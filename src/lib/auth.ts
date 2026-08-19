import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { organization } from 'better-auth/plugins/organization';
import { phoneNumber } from 'better-auth/plugins/phone-number';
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
} from '#/db/schema';
import { db } from "#/db"
import { getTemporaryAuthEmail, isValidAuthPhone, verifyStaticOtp } from "#/lib/phone-auth";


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
	plugins: [
		phoneNumber({
			otpLength: 6,
			expiresIn: 300,
			allowedAttempts: 3,
			requireVerification: true,
			phoneNumberValidator: isValidAuthPhone,
			sendOTP: async () => {
				// Temporary local delivery stub. The real gateway will replace this.
			},
			verifyOTP: async ({ code }) => verifyStaticOtp(code),
			signUpOnVerification: {
				getTempEmail: getTemporaryAuthEmail,
				getTempName: (phoneNumber) => phoneNumber,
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
	],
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
});
