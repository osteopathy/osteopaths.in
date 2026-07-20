import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { userTable } from "./index";
import { relations, type InferSelectModel } from "drizzle-orm";

/**
 * PRACTITIONER CREDENTIALS - Email/password authentication for service providers
 *
 * Replaces the per-application accessUsername/accessPassword pattern with a proper
 * authentication system. Credentials are created manually by admin.
 *
 * Flow:
 * 1. Admin creates practitioner_credential for a user
 * 2. Practitioner logs in at /app with email/password
 * 3. System validates credentials and loads their application + service_provider data
 * 4. Practitioner can manage their profile through the dashboard
 *
 * Security:
 * - Passwords are hashed using bcrypt/argon2 (never stored plain)
 * - Email must be unique across all credentials
 * - Can be deactivated without deleting (isActive flag)
 * - Linked to user table for full profile access
 */
export const practitionerCredentialTable = createTable("practitioner_credential", {
	id,

	// Reference to user
	userId: text("user_id")
		.notNull()
		.unique() // One credential per user
		.references(() => userTable.id, { onDelete: "cascade" }),

	// Login credentials
	email: text("email").notNull().unique(),
	/** Hashed password (bcrypt/argon2) - never store plaintext */
	passwordHash: text("password_hash").notNull(),

	// Status
	/** Can be deactivated without deletion - useful for temporary suspension */
	isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),

	// Metadata
	/** When password was last changed - useful for forcing periodic resets */
	lastPasswordChange: text("last_password_change"),
	/** Track when credential was last used */
	lastLoginAt: text("last_login_at"),

	...timestamps
});

export type PractitionerCredential = InferSelectModel<typeof practitionerCredentialTable>;

export const practitionerCredentialRelation = relations(practitionerCredentialTable, ({ one }) => ({
	user: one(userTable, {
		fields: [practitionerCredentialTable.userId],
		references: [userTable.id]
	})
}));
