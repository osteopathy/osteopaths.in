import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { deleteUserAccount, getAdminUserDetails, listAdminUsers, updateUserRoles } from "./server";

const sortSchema = z.object({
	id: z.enum(["name", "email", "role", "status", "createdAt", "appointmentCount"]),
	desc: z.boolean(),
});

export const adminUsersQuerySchema = z.object({
	pageIndex: z.number().int().min(0).default(0),
	pageSize: z.number().int().min(1).max(100).default(25),
	search: z.string().trim().max(120).optional(),
	role: z.enum(["user", "admin", "service_provider", "student"]).optional(),
	status: z.enum(["verified", "idle"]).optional(),
	serviceId: z.string().trim().min(1).optional(),
	providerId: z.string().trim().min(1).optional(),
	appointmentStatus: z.enum([
		"requested",
		"pending",
		"accepted",
		"confirmed",
		"rejected",
		"withdrawn",
		"cancelled",
		"completed",
		"no-show",
	]).optional(),
	sort: z.array(sortSchema).max(3).default([]),
});

export const listAdminUsersFn = createServerFn({ method: "GET" })
	.validator(adminUsersQuerySchema)
	.handler(async ({ data }) => listAdminUsers(getRequest().headers, data));

export const getAdminUserDetailsFn = createServerFn({ method: "GET" })
	.validator(z.object({ userId: z.string().trim().min(1) }))
	.handler(async ({ data }) => getAdminUserDetails(getRequest().headers, data.userId));

export const adminUserRoleSchema = z.enum(["user", "admin", "service_provider", "student"]);

export const updateUserRolesFn = createServerFn({ method: "POST" })
	.validator(
		z.object({
			userIds: z.array(z.string().trim().min(1)).min(1).max(200),
			role: adminUserRoleSchema,
		}),
	)
	.handler(async ({ data }) => updateUserRoles(getRequest().headers, data));

export const deleteUserAccountFn = createServerFn({ method: "POST" })
	.validator(z.object({ userId: z.string().trim().min(1) }))
	.handler(async ({ data }) => deleteUserAccount(getRequest().headers, data.userId));
