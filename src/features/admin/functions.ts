import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { requireAdmin } from "./access.server";

export const getAdminAccessFn = createServerFn({ method: "GET" }).handler(async () => {
	try {
		await requireAdmin(getRequest().headers);
		return true;
	} catch {
		return false;
	}
});
