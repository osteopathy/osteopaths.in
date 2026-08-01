import { relations } from "drizzle-orm/relations";
import { user, userSession, userAccount, userApplication, student, serviceProviderDateWiseSchedule, serviceProviderAppointmentRequest, serviceProvider, organization, service, serviceSubscription, userNotification, userNotificationSubscription, organizationMember, organizationInvitation, organizationTeamMember, organizationTeam, serviceProviderWeeklyHours, serviceProviderOffering, serviceProviderCredential, serviceProviderTestimonial, serviceProviderSocialLink, serviceStatDefinition, serviceProviderStat, serviceSpecialization, serviceProviderSpecialization, serviceProviderAppointment, practitionerCredential, articleSeries, article, tag, articleTag, articleLike, articleComment, articleProvider, articleService, articleOrganization, eventService, event, eventOrganizer, eventRegistration, eventSession, application, applicationApplicant, applicationService, applicationOrganization, applicationPoster } from "./schema";

export const userSessionRelations = relations(userSession, ({one}) => ({
	user: one(user, {
		fields: [userSession.userId],
		references: [user.id]
	}),
}));

export const userRelations = relations(user, ({many}) => ({
	userSessions: many(userSession),
	userAccounts: many(userAccount),
	userApplications: many(userApplication),
	students: many(student),
	serviceProviderAppointmentRequests: many(serviceProviderAppointmentRequest),
	serviceSubscriptions: many(serviceSubscription),
	userNotifications: many(userNotification),
	userNotificationSubscriptions: many(userNotificationSubscription),
	organizationMembers: many(organizationMember),
	organizationInvitations: many(organizationInvitation),
	organizationTeamMembers: many(organizationTeamMember),
	serviceProviders: many(serviceProvider),
	serviceProviderAppointments: many(serviceProviderAppointment),
	practitionerCredentials: many(practitionerCredential),
	articleLikes: many(articleLike),
	articleComments: many(articleComment),
	eventRegistrations: many(eventRegistration),
	applicationApplicants: many(applicationApplicant),
}));

export const userAccountRelations = relations(userAccount, ({one}) => ({
	user: one(user, {
		fields: [userAccount.userId],
		references: [user.id]
	}),
}));

export const userApplicationRelations = relations(userApplication, ({one}) => ({
	user: one(user, {
		fields: [userApplication.userId],
		references: [user.id]
	}),
}));

export const studentRelations = relations(student, ({one}) => ({
	user: one(user, {
		fields: [student.userId],
		references: [user.id]
	}),
}));

export const serviceProviderAppointmentRequestRelations = relations(serviceProviderAppointmentRequest, ({one, many}) => ({
	serviceProviderDateWiseSchedule: one(serviceProviderDateWiseSchedule, {
		fields: [serviceProviderAppointmentRequest.dateWiseScheduleId],
		references: [serviceProviderDateWiseSchedule.id]
	}),
	serviceProvider: one(serviceProvider, {
		fields: [serviceProviderAppointmentRequest.serviceProviderId],
		references: [serviceProvider.id]
	}),
	user: one(user, {
		fields: [serviceProviderAppointmentRequest.userId],
		references: [user.id]
	}),
	serviceProviderAppointments: many(serviceProviderAppointment),
}));

export const serviceProviderDateWiseScheduleRelations = relations(serviceProviderDateWiseSchedule, ({one, many}) => ({
	serviceProviderAppointmentRequests: many(serviceProviderAppointmentRequest),
	serviceProvider: one(serviceProvider, {
		fields: [serviceProviderDateWiseSchedule.serviceProviderId],
		references: [serviceProvider.id]
	}),
}));

export const serviceProviderRelations = relations(serviceProvider, ({one, many}) => ({
	serviceProviderAppointmentRequests: many(serviceProviderAppointmentRequest),
	serviceSubscriptions: many(serviceSubscription),
	serviceProviderWeeklyHours: many(serviceProviderWeeklyHours),
	serviceProviderOfferings: many(serviceProviderOffering),
	serviceProviderCredentials: many(serviceProviderCredential),
	serviceProviderTestimonials: many(serviceProviderTestimonial),
	serviceProviderSocialLinks: many(serviceProviderSocialLink),
	serviceProviderStats: many(serviceProviderStat),
	serviceProviderSpecializations: many(serviceProviderSpecialization),
	serviceProviderDateWiseSchedules: many(serviceProviderDateWiseSchedule),
	service: one(service, {
		fields: [serviceProvider.serviceId],
		references: [service.id]
	}),
	user: one(user, {
		fields: [serviceProvider.userId],
		references: [user.id]
	}),
	serviceProviderAppointments: many(serviceProviderAppointment),
	articleProviders: many(articleProvider),
	eventOrganizers: many(eventOrganizer),
	eventRegistrations: many(eventRegistration),
	applicationPosters: many(applicationPoster),
}));

export const serviceRelations = relations(service, ({one, many}) => ({
	organization: one(organization, {
		fields: [service.organizationId],
		references: [organization.id]
	}),
	serviceStatDefinitions: many(serviceStatDefinition),
	serviceSpecializations: many(serviceSpecialization),
	serviceProviders: many(serviceProvider),
	articleServices: many(articleService),
	eventServices: many(eventService),
	applicationServices: many(applicationService),
}));

export const organizationRelations = relations(organization, ({many}) => ({
	services: many(service),
	organizationMembers: many(organizationMember),
	organizationInvitations: many(organizationInvitation),
	organizationTeams: many(organizationTeam),
	articleOrganizations: many(articleOrganization),
	applicationOrganizations: many(applicationOrganization),
}));

export const serviceSubscriptionRelations = relations(serviceSubscription, ({one}) => ({
	serviceProvider: one(serviceProvider, {
		fields: [serviceSubscription.serviceProviderId],
		references: [serviceProvider.id]
	}),
	user: one(user, {
		fields: [serviceSubscription.userId],
		references: [user.id]
	}),
}));

export const userNotificationRelations = relations(userNotification, ({one}) => ({
	user: one(user, {
		fields: [userNotification.userId],
		references: [user.id]
	}),
}));

export const userNotificationSubscriptionRelations = relations(userNotificationSubscription, ({one}) => ({
	user: one(user, {
		fields: [userNotificationSubscription.userId],
		references: [user.id]
	}),
}));

export const organizationMemberRelations = relations(organizationMember, ({one}) => ({
	user: one(user, {
		fields: [organizationMember.userId],
		references: [user.id]
	}),
	organization: one(organization, {
		fields: [organizationMember.organizationId],
		references: [organization.id]
	}),
}));

export const organizationInvitationRelations = relations(organizationInvitation, ({one}) => ({
	user: one(user, {
		fields: [organizationInvitation.inviterId],
		references: [user.id]
	}),
	organization: one(organization, {
		fields: [organizationInvitation.organizationId],
		references: [organization.id]
	}),
}));

export const organizationTeamMemberRelations = relations(organizationTeamMember, ({one}) => ({
	user: one(user, {
		fields: [organizationTeamMember.userId],
		references: [user.id]
	}),
	organizationTeam: one(organizationTeam, {
		fields: [organizationTeamMember.teamId],
		references: [organizationTeam.id]
	}),
}));

export const organizationTeamRelations = relations(organizationTeam, ({one, many}) => ({
	organizationTeamMembers: many(organizationTeamMember),
	organization: one(organization, {
		fields: [organizationTeam.organizationId],
		references: [organization.id]
	}),
}));

export const serviceProviderWeeklyHoursRelations = relations(serviceProviderWeeklyHours, ({one}) => ({
	serviceProvider: one(serviceProvider, {
		fields: [serviceProviderWeeklyHours.serviceProviderId],
		references: [serviceProvider.id]
	}),
}));

export const serviceProviderOfferingRelations = relations(serviceProviderOffering, ({one, many}) => ({
	serviceProvider: one(serviceProvider, {
		fields: [serviceProviderOffering.serviceProviderId],
		references: [serviceProvider.id]
	}),
	serviceProviderAppointments: many(serviceProviderAppointment),
}));

export const serviceProviderCredentialRelations = relations(serviceProviderCredential, ({one}) => ({
	serviceProvider: one(serviceProvider, {
		fields: [serviceProviderCredential.serviceProviderId],
		references: [serviceProvider.id]
	}),
}));

export const serviceProviderTestimonialRelations = relations(serviceProviderTestimonial, ({one}) => ({
	serviceProvider: one(serviceProvider, {
		fields: [serviceProviderTestimonial.serviceProviderId],
		references: [serviceProvider.id]
	}),
}));

export const serviceProviderSocialLinkRelations = relations(serviceProviderSocialLink, ({one}) => ({
	serviceProvider: one(serviceProvider, {
		fields: [serviceProviderSocialLink.serviceProviderId],
		references: [serviceProvider.id]
	}),
}));

export const serviceProviderStatRelations = relations(serviceProviderStat, ({one}) => ({
	serviceStatDefinition: one(serviceStatDefinition, {
		fields: [serviceProviderStat.statDefinitionId],
		references: [serviceStatDefinition.id]
	}),
	serviceProvider: one(serviceProvider, {
		fields: [serviceProviderStat.serviceProviderId],
		references: [serviceProvider.id]
	}),
}));

export const serviceStatDefinitionRelations = relations(serviceStatDefinition, ({one, many}) => ({
	serviceProviderStats: many(serviceProviderStat),
	service: one(service, {
		fields: [serviceStatDefinition.serviceId],
		references: [service.id]
	}),
}));

export const serviceProviderSpecializationRelations = relations(serviceProviderSpecialization, ({one}) => ({
	serviceSpecialization: one(serviceSpecialization, {
		fields: [serviceProviderSpecialization.specializationId],
		references: [serviceSpecialization.id]
	}),
	serviceProvider: one(serviceProvider, {
		fields: [serviceProviderSpecialization.serviceProviderId],
		references: [serviceProvider.id]
	}),
}));

export const serviceSpecializationRelations = relations(serviceSpecialization, ({one, many}) => ({
	serviceProviderSpecializations: many(serviceProviderSpecialization),
	service: one(service, {
		fields: [serviceSpecialization.serviceId],
		references: [service.id]
	}),
}));

export const serviceProviderAppointmentRelations = relations(serviceProviderAppointment, ({one}) => ({
	serviceProviderAppointmentRequest: one(serviceProviderAppointmentRequest, {
		fields: [serviceProviderAppointment.requestId],
		references: [serviceProviderAppointmentRequest.id]
	}),
	serviceProviderOffering: one(serviceProviderOffering, {
		fields: [serviceProviderAppointment.offeringId],
		references: [serviceProviderOffering.id]
	}),
	serviceProvider: one(serviceProvider, {
		fields: [serviceProviderAppointment.serviceProviderId],
		references: [serviceProvider.id]
	}),
	user: one(user, {
		fields: [serviceProviderAppointment.userId],
		references: [user.id]
	}),
}));

export const practitionerCredentialRelations = relations(practitionerCredential, ({one}) => ({
	user: one(user, {
		fields: [practitionerCredential.userId],
		references: [user.id]
	}),
}));

export const articleRelations = relations(article, ({one, many}) => ({
	articleSery: one(articleSeries, {
		fields: [article.seriesId],
		references: [articleSeries.id]
	}),
	articleTags: many(articleTag),
	articleLikes: many(articleLike),
	articleComments: many(articleComment),
	articleProviders: many(articleProvider),
	articleServices: many(articleService),
	articleOrganizations: many(articleOrganization),
}));

export const articleSeriesRelations = relations(articleSeries, ({many}) => ({
	articles: many(article),
}));

export const articleTagRelations = relations(articleTag, ({one}) => ({
	tag: one(tag, {
		fields: [articleTag.tagId],
		references: [tag.id]
	}),
	article: one(article, {
		fields: [articleTag.articleId],
		references: [article.id]
	}),
}));

export const tagRelations = relations(tag, ({many}) => ({
	articleTags: many(articleTag),
}));

export const articleLikeRelations = relations(articleLike, ({one}) => ({
	user: one(user, {
		fields: [articleLike.userId],
		references: [user.id]
	}),
	article: one(article, {
		fields: [articleLike.articleId],
		references: [article.id]
	}),
}));

export const articleCommentRelations = relations(articleComment, ({one, many}) => ({
	articleComment: one(articleComment, {
		fields: [articleComment.parentId],
		references: [articleComment.id],
		relationName: "articleComment_parentId_articleComment_id"
	}),
	articleComments: many(articleComment, {
		relationName: "articleComment_parentId_articleComment_id"
	}),
	user: one(user, {
		fields: [articleComment.userId],
		references: [user.id]
	}),
	article: one(article, {
		fields: [articleComment.articleId],
		references: [article.id]
	}),
}));

export const articleProviderRelations = relations(articleProvider, ({one}) => ({
	serviceProvider: one(serviceProvider, {
		fields: [articleProvider.providerId],
		references: [serviceProvider.id]
	}),
	article: one(article, {
		fields: [articleProvider.articleId],
		references: [article.id]
	}),
}));

export const articleServiceRelations = relations(articleService, ({one}) => ({
	service: one(service, {
		fields: [articleService.serviceId],
		references: [service.id]
	}),
	article: one(article, {
		fields: [articleService.articleId],
		references: [article.id]
	}),
}));

export const articleOrganizationRelations = relations(articleOrganization, ({one}) => ({
	organization: one(organization, {
		fields: [articleOrganization.organizationId],
		references: [organization.id]
	}),
	article: one(article, {
		fields: [articleOrganization.articleId],
		references: [article.id]
	}),
}));

export const eventServiceRelations = relations(eventService, ({one}) => ({
	service: one(service, {
		fields: [eventService.serviceId],
		references: [service.id]
	}),
	event: one(event, {
		fields: [eventService.eventId],
		references: [event.id]
	}),
}));

export const eventRelations = relations(event, ({many}) => ({
	eventServices: many(eventService),
	eventOrganizers: many(eventOrganizer),
	eventRegistrations: many(eventRegistration),
	eventSessions: many(eventSession),
}));

export const eventOrganizerRelations = relations(eventOrganizer, ({one}) => ({
	serviceProvider: one(serviceProvider, {
		fields: [eventOrganizer.serviceProviderId],
		references: [serviceProvider.id]
	}),
	event: one(event, {
		fields: [eventOrganizer.eventId],
		references: [event.id]
	}),
}));

export const eventRegistrationRelations = relations(eventRegistration, ({one}) => ({
	serviceProvider: one(serviceProvider, {
		fields: [eventRegistration.serviceProviderId],
		references: [serviceProvider.id]
	}),
	user: one(user, {
		fields: [eventRegistration.userId],
		references: [user.id]
	}),
	event: one(event, {
		fields: [eventRegistration.eventId],
		references: [event.id]
	}),
}));

export const eventSessionRelations = relations(eventSession, ({one}) => ({
	event: one(event, {
		fields: [eventSession.eventId],
		references: [event.id]
	}),
}));

export const applicationApplicantRelations = relations(applicationApplicant, ({one}) => ({
	application: one(application, {
		fields: [applicationApplicant.applicationId],
		references: [application.id]
	}),
	user: one(user, {
		fields: [applicationApplicant.userId],
		references: [user.id]
	}),
}));

export const applicationRelations = relations(application, ({many}) => ({
	applicationApplicants: many(applicationApplicant),
	applicationServices: many(applicationService),
	applicationOrganizations: many(applicationOrganization),
	applicationPosters: many(applicationPoster),
}));

export const applicationServiceRelations = relations(applicationService, ({one}) => ({
	service: one(service, {
		fields: [applicationService.serviceId],
		references: [service.id]
	}),
	application: one(application, {
		fields: [applicationService.applicationId],
		references: [application.id]
	}),
}));

export const applicationOrganizationRelations = relations(applicationOrganization, ({one}) => ({
	organization: one(organization, {
		fields: [applicationOrganization.organizationId],
		references: [organization.id]
	}),
	application: one(application, {
		fields: [applicationOrganization.applicationId],
		references: [application.id]
	}),
}));

export const applicationPosterRelations = relations(applicationPoster, ({one}) => ({
	serviceProvider: one(serviceProvider, {
		fields: [applicationPoster.serviceProviderId],
		references: [serviceProvider.id]
	}),
	application: one(application, {
		fields: [applicationPoster.applicationId],
		references: [application.id]
	}),
}));