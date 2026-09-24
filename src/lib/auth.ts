import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { organization } from 'better-auth/plugins/organization';
import { phoneNumber } from 'better-auth/plugins/phone-number';
import { verifyMsg91AccessToken } from '#/lib/server/msg91';
import { normalizePhoneDigits } from '#/lib/phone';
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
		phoneNumber({
				// MSG91's widget originates and verifies the OTP entirely client-side; better-auth never sends one.
				sendOTP: async () => {},
				// Round-trip the widget's access-token (passed through as `code`) through MSG91's own
				// verifyAccessToken API before trusting it - the actual trust boundary. No stored-OTP
				// bookkeeping needed since MSG91 is the source of truth.
				verifyOTP: async ({ phoneNumber: submittedPhone, code: accessToken }) => {
					try {
						const { phone: confirmedPhone } = await verifyMsg91AccessToken(accessToken);
						return normalizePhoneDigits(confirmedPhone) === normalizePhoneDigits(submittedPhone);
					} catch (error) {
						// better-auth's verifyOTP contract is a boolean predicate, so callers always
						// see the same "invalid code" outcome either way - but an MSG91 outage or a
						// misconfigured MSG91_AUTH_KEY looks identical to a wrong OTP without this log,
						// masking real outages as user error in any monitoring based on sign-in failures.
						console.error("[phone sign-in] verifyMsg91AccessToken failed:", error);
						return false;
					}
				},
				// Deliberately omitted: signUpOnVerification. Phone sign-in must never create an
				// account - an unrecognized phone number falls through to better-auth's own
				// "Failed to update user" rejection, which the sign-in page translates into a
				// friendlier message.
				schema: {
					user: {
						fields: {
							phoneNumber: "phone",
							phoneNumberVerified: "phoneVerified",
						},
					},
				},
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
