import "dotenv/config";
import { createClient } from "@libsql/client";
// npm run update-user-email -- \
//   --user-id RIPYHYIBSX \
//   --email new@example.com
function getFlag(argv: string[], flag: string) {
	const index = argv.indexOf(flag);
	const value = argv[index + 1];
	if (index === -1 || !value || value.startsWith("--")) return "";
	return value.trim();
}

const userId = getFlag(process.argv.slice(2), "--user-id");
const email = getFlag(process.argv.slice(2), "--email").toLowerCase();

if (!userId) throw new Error("Provide --user-id.");
if (!email || !email.includes("@")) throw new Error("Provide a valid email with --email.");

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not set");

const client = createClient({
	url: databaseUrl,
	authToken: process.env.DATABASE_AUTH_TOKEN
});

try {
	const user = await client.execute({
		sql: `SELECT "id", "email" FROM "user" WHERE "id" = ? LIMIT 1`,
		args: [userId]
	});
	if (user.rows.length === 0) throw new Error(`User ${userId} was not found.`);

	const emailOwner = await client.execute({
		sql: `SELECT "id" FROM "user" WHERE lower("email") = lower(?) AND "id" <> ? LIMIT 1`,
		args: [email, userId]
	});
	if (emailOwner.rows.length > 0) {
		throw new Error(`Email ${email} is already used by user ${emailOwner.rows[0]?.id}.`);
	}

	await client.batch([
		{
			sql: `UPDATE "user" SET "email" = ?, "updated_at" = ? WHERE "id" = ?`,
			args: [email, Date.now(), userId]
		},
		{
			sql: `UPDATE "user_application" SET "email" = ?, "support_email" = ?, "updated_at" = ?
				WHERE "user_id" = ?`,
			args: [email, email, Date.now(), userId]
		},
		{
			sql: `UPDATE "service_provider" SET "support_email" = ?, "updated_at" = ?
				WHERE "user_id" = ?`,
			args: [email, Date.now(), userId]
		}
	], "write");

	console.log(`Updated email for user ${userId}: ${String(user.rows[0]?.email)} -> ${email}`);
} finally {
	await client.close();
}
