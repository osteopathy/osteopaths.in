import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { applicationReviewModes } from "#/db/schema";
import { approveApplication, listServiceApplications, rejectApplication } from "./applications.server";
import {
	listCommunityMembers,
	listCommunityMessagesForAdmin,
	muteCommunityMember,
	reinstateCommunityMember,
	removeCommunityMember,
	removeCommunityMessage,
} from "./community.server";
import { lifecycleActions } from "./lifecycle";
import {
	addServiceSpecialization,
	addServiceStatDefinition,
	createService,
	deleteService,
	getAdminServiceDetails,
	listAdminServices,
	transitionServiceStatus,
	updateService,
	updateServiceOnboardingFields,
	updateServiceDefaults,
	updateServiceSpecialization,
	updateServiceStatDefinition,
} from "./server";

const REASON_REQUIRED_ACTIONS = new Set<(typeof lifecycleActions)[number]>(["retire", "deactivate"]);

export const lifecycleActionSchema = z.enum(lifecycleActions);

export const listAdminServicesFn = createServerFn({ method: "GET" }).handler(async () =>
	listAdminServices(getRequest().headers),
);

export const getAdminServiceDetailsFn = createServerFn({ method: "GET" })
	.validator(z.object({ serviceId: z.string().trim().min(1) }))
	.handler(async ({ data }) => getAdminServiceDetails(getRequest().headers, data.serviceId));

export const createServiceSchema = z.object({
	name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
	slug: z.string().trim().min(2, "Slug must be at least 2 characters.").max(80),
	description: z.string().trim().min(1, "Description is required.").max(2000),
});

export const createServiceFn = createServerFn({ method: "POST" })
	.validator(createServiceSchema)
	.handler(async ({ data }) => createService(getRequest().headers, data));

export const applicationReviewModeSchema = z.enum(applicationReviewModes);

export const updateServiceSchema = z.object({
	serviceId: z.string().trim().min(1),
	name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
	description: z.string().trim().min(1, "Description is required.").max(2000),
	applicationReviewMode: applicationReviewModeSchema,
	reason: z.string().trim().max(2000).optional(),
});

export const updateServiceFn = createServerFn({ method: "POST" })
	.validator(updateServiceSchema)
	.handler(async ({ data }) => updateService(getRequest().headers, data));

export const updateServiceOnboardingFieldsSchema = z.object({
	serviceId: z.string().trim().min(1),
	// Whitelist, option and required-field checks live in validateOverrides (server).
	overrides: z.record(z.string(), z.object({ defaultValue: z.union([z.string(), z.array(z.string())]).optional() })),
	reason: z.string().trim().max(2000).optional(),
});

export const updateServiceOnboardingFieldsFn = createServerFn({ method: "POST" })
	.validator(updateServiceOnboardingFieldsSchema)
	.handler(async ({ data }) => updateServiceOnboardingFields(getRequest().headers, data));

export const updateServiceDefaultsSchema = z.object({
	serviceId: z.string().trim().min(1),
	// Ranges and key rules live in validateDefaultOffering / validatePracticeSettings (server).
	defaultOffering: z.object({ name: z.string(), durationMinutes: z.number(), price: z.number() }).nullable(),
	practiceSettings: z.array(z.object({ value: z.string(), label: z.string() })),
	reason: z.string().trim().max(2000).optional(),
});

export const updateServiceDefaultsFn = createServerFn({ method: "POST" })
	.validator(updateServiceDefaultsSchema)
	.handler(async ({ data }) => updateServiceDefaults(getRequest().headers, data));

export const transitionServiceSchema = z
	.object({
		serviceId: z.string().trim().min(1),
		action: lifecycleActionSchema,
		reason: z.string().trim().max(2000).optional(),
	})
	.superRefine((data, ctx) => {
		if (REASON_REQUIRED_ACTIONS.has(data.action) && !data.reason?.trim()) {
			ctx.addIssue({
				code: "custom",
				path: ["reason"],
				message: `A reason is required to ${data.action} a Service.`,
			});
		}
	});

export const transitionServiceFn = createServerFn({ method: "POST" })
	.validator(transitionServiceSchema)
	.handler(async ({ data }) => transitionServiceStatus(getRequest().headers, data));

export const deleteServiceSchema = z.object({
	serviceId: z.string().trim().min(1),
	reason: z.string().trim().min(1, "A reason is required to delete a Service.").max(2000),
});

export const deleteServiceFn = createServerFn({ method: "POST" })
	.validator(deleteServiceSchema)
	.handler(async ({ data }) => deleteService(getRequest().headers, data));

const specializationFieldsSchema = {
	key: z.string().trim().max(80).optional().default(""),
	label: z.string().trim().min(1, "Label is required.").max(120),
	description: z.string().trim().max(2000).optional(),
	sortOrder: z.number().int().min(0).max(1000).optional(),
};

export const addServiceSpecializationSchema = z.object({
	serviceId: z.string().trim().min(1),
	...specializationFieldsSchema,
});

export const addServiceSpecializationFn = createServerFn({ method: "POST" })
	.validator(addServiceSpecializationSchema)
	.handler(async ({ data }) => addServiceSpecialization(getRequest().headers, data));

export const updateServiceSpecializationSchema = z.object({
	specializationId: z.string().trim().min(1),
	...specializationFieldsSchema,
});

export const updateServiceSpecializationFn = createServerFn({ method: "POST" })
	.validator(updateServiceSpecializationSchema)
	.handler(async ({ data }) => updateServiceSpecialization(getRequest().headers, data));

export const addServiceStatDefinitionSchema = z.object({
	serviceId: z.string().trim().min(1),
	...specializationFieldsSchema,
});

export const addServiceStatDefinitionFn = createServerFn({ method: "POST" })
	.validator(addServiceStatDefinitionSchema)
	.handler(async ({ data }) => addServiceStatDefinition(getRequest().headers, data));

export const updateServiceStatDefinitionSchema = z.object({
	statDefinitionId: z.string().trim().min(1),
	...specializationFieldsSchema,
});

export const updateServiceStatDefinitionFn = createServerFn({ method: "POST" })
	.validator(updateServiceStatDefinitionSchema)
	.handler(async ({ data }) => updateServiceStatDefinition(getRequest().headers, data));

const applicationStatusSchema = z.enum(["pending", "under-review", "approved", "rejected"]);

export const listServiceApplicationsSchema = z.object({
	serviceId: z.string().trim().min(1),
	statuses: z.array(applicationStatusSchema).min(1).optional(),
});

export const listServiceApplicationsFn = createServerFn({ method: "GET" })
	.validator(listServiceApplicationsSchema)
	.handler(async ({ data }) =>
		listServiceApplications(getRequest().headers, data.serviceId, data.statuses ?? ["pending"]),
	);

export const approveApplicationSchema = z.object({
	applicationId: z.string().trim().min(1),
	reviewNotes: z.string().trim().max(2000).optional(),
});

export const approveApplicationFn = createServerFn({ method: "POST" })
	.validator(approveApplicationSchema)
	.handler(async ({ data }) => approveApplication(getRequest().headers, data));

export const rejectApplicationSchema = z.object({
	applicationId: z.string().trim().min(1),
	reviewNotes: z.string().trim().min(1, "A reason is required to reject an application.").max(2000),
});

export const rejectApplicationFn = createServerFn({ method: "POST" })
	.validator(rejectApplicationSchema)
	.handler(async ({ data }) => rejectApplication(getRequest().headers, data));

export const listCommunityMembersSchema = z.object({ serviceId: z.string().trim().min(1) });

export const listCommunityMembersFn = createServerFn({ method: "GET" })
	.validator(listCommunityMembersSchema)
	.handler(async ({ data }) => listCommunityMembers(getRequest().headers, data.serviceId));

export const listCommunityMessagesFn = createServerFn({ method: "GET" })
	.validator(listCommunityMembersSchema)
	.handler(async ({ data }) => listCommunityMessagesForAdmin(getRequest().headers, data.serviceId));

const moderationReasonSchema = z.string().trim().max(2000).optional();

export const removeCommunityMessageSchema = z.object({
	messageId: z.string().trim().min(1),
	reason: moderationReasonSchema,
});

export const removeCommunityMessageFn = createServerFn({ method: "POST" })
	.validator(removeCommunityMessageSchema)
	.handler(async ({ data }) => removeCommunityMessage(getRequest().headers, data));

export const communityMembershipActionSchema = z.object({
	membershipId: z.string().trim().min(1),
	reason: moderationReasonSchema,
});

export const muteCommunityMemberFn = createServerFn({ method: "POST" })
	.validator(communityMembershipActionSchema)
	.handler(async ({ data }) => muteCommunityMember(getRequest().headers, data));

export const removeCommunityMemberFn = createServerFn({ method: "POST" })
	.validator(communityMembershipActionSchema)
	.handler(async ({ data }) => removeCommunityMember(getRequest().headers, data));

export const reinstateCommunityMemberFn = createServerFn({ method: "POST" })
	.validator(communityMembershipActionSchema)
	.handler(async ({ data }) => reinstateCommunityMember(getRequest().headers, data));
