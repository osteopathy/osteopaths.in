import { auth } from "#/lib/auth";
import { db } from "#/db";
import { userTable } from "#/db/schema";
import { eq } from "drizzle-orm";

export async function requireAdmin(headers: Headers) {
	const session = await auth.api.getSession({ headers });
	if (!session?.user?.id) {
		throw new Error("You must be signed in to access the admin area.");
	}
	const user = await db.query.userTable.findFirst({
		where: eq(userTable.id, session.user.id),
		columns: { role: true },
	});
	if (user?.role !== "admin") {
		throw new Error("You do not have permission to access the admin area.");
	}
	return session.user;
}
