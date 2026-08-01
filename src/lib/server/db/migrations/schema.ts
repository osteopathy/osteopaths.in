import { sqliteTable, AnySQLiteColumn, text, integer, index, uniqueIndex, foreignKey, real } from "drizzle-orm/sqlite-core"
  import { sql } from "drizzle-orm"

export const user = sqliteTable("user", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	email: text().notNull(),
	phone: text(),
	emailVerified: integer("email_verified").default(false).notNull(),
	image: text(),
	isAnonymous: integer("is_anonymous").default(false),
	status: text(),
	metadata: text(),
	role: text().default("user"),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const userSession = sqliteTable("user_session", {
	id: text().primaryKey().notNull(),
	expiresAt: integer("expires_at").notNull(),
	token: text().notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	activeOrganizationId: text("active_organization_id"),
	activeTeamId: text("active_team_id"),
},
(table) => [
	index("session_userId_idx").on(table.userId),
	uniqueIndex("user_session_token_unique").on(table.token),
]);

export const userAccount = sqliteTable("user_account", {
	id: text().primaryKey().notNull(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: integer("access_token_expires_at"),
	refreshTokenExpiresAt: integer("refresh_token_expires_at"),
	scope: text(),
	password: text(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
},
(table) => [
	index("account_userId_idx").on(table.userId),
]);

export const userVerification = sqliteTable("user_verification", {
	id: text().primaryKey().notNull(),
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: integer("expires_at").notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
},
(table) => [
	index("verification_identifier_idx").on(table.identifier),
]);

export const userApplication = sqliteTable("user_application", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	supportPhone: text("support_phone"),
	credentials: text().default("[]").notNull(),
	clinicName: text("clinic_name"),
	clinicStreet: text("clinic_street"),
	yearsOfExperience: integer("years_of_experience"),
	status: text().default("pending").notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	description: text(),
	supportEmail: text("support_email"),
	username: text(),
	clinicCity: text("clinic_city"),
	clinicState: text("clinic_state"),
	clinicPostalCode: text("clinic_postal_code"),
	clinicCountry: text("clinic_country").default("India"),
	consent: integer().notNull(),
	whatsappNumber: text("whatsapp_number"),
	serviceId: text("service_id").notNull(),
	serviceProviderId: text("service_provider_id"),
	fullName: text("full_name").notNull(),
	email: text().notNull(),
	phone: text().notNull(),
	servicesOffered: text("services_offered").default("[]").notNull(),
	reviewNotes: text("review_notes"),
	reviewedAt: integer("reviewed_at"),
	reviewedBy: text("reviewed_by"),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const student = sqliteTable("student", {
	id: text().primaryKey().notNull(),
	batch: text(),
	course: text(),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const serviceProviderAppointmentRequest = sqliteTable("service_provider_appointment_request", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").references(() => user.id, { onDelete: "cascade" } ),
	serviceProviderId: text("service_provider_id").references(() => serviceProvider.id),
	dateWiseScheduleId: text("date_wise_schedule_id").references(() => serviceProviderDateWiseSchedule.id),
	date: text(),
	startAt: text("start_at"),
	endAt: text("end_at"),
	note: text(),
	status: text(),
	withdrawnReason: text("withdrawn_reason"),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const service = sqliteTable("service", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	description: text().notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	organizationId: text("organization_id").references(() => organization.id),
	slug: text().notNull(),
},
(table) => [
	uniqueIndex("service_slug_unique").on(table.slug),
]);

export const serviceSubscription = sqliteTable("service_subscription", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	serviceProviderId: text("service_provider_id").references(() => serviceProvider.id),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const userNotification = sqliteTable("user_notification", {
	id: text().primaryKey().notNull(),
	title: text(),
	body: text(),
	status: text(),
	userId: text("user_id").references(() => user.id, { onDelete: "cascade" } ),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const userNotificationSubscription = sqliteTable("user_notification_subscription", {
	id: text().primaryKey().notNull(),
	endpoint: text(),
	p256Dh: text(),
	auth: text(),
	userId: text("user_id").references(() => user.id, { onDelete: "cascade" } ),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const organizationMember = sqliteTable("organization_member", {
	id: text().primaryKey().notNull(),
	organizationId: text("organization_id").notNull().references(() => organization.id, { onDelete: "cascade" } ),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	role: text().default("member").notNull(),
	createdAt: integer("created_at").notNull(),
},
(table) => [
	index("organization_member_userId_idx").on(table.userId),
	index("organization_member_organizationId_idx").on(table.organizationId),
]);

export const organizationInvitation = sqliteTable("organization_invitation", {
	id: text().primaryKey().notNull(),
	organizationId: text("organization_id").notNull().references(() => organization.id, { onDelete: "cascade" } ),
	email: text().notNull(),
	role: text(),
	teamId: text("team_id"),
	status: text().default("pending").notNull(),
	expiresAt: integer("expires_at").notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	inviterId: text("inviter_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
},
(table) => [
	index("organization_invitation_email_idx").on(table.email),
	index("organization_invitation_organizationId_idx").on(table.organizationId),
]);

export const organizationTeamMember = sqliteTable("organization_team_member", {
	id: text().primaryKey().notNull(),
	teamId: text("team_id").notNull().references(() => organizationTeam.id, { onDelete: "cascade" } ),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	createdAt: integer("created_at"),
},
(table) => [
	index("organization_team_member_userId_idx").on(table.userId),
	index("organization_team_member_teamId_idx").on(table.teamId),
]);

export const organizationTeam = sqliteTable("organization_team", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	organizationId: text("organization_id").notNull().references(() => organization.id, { onDelete: "cascade" } ),
	createdAt: integer("created_at").notNull(),
	updatedAt: integer("updated_at"),
},
(table) => [
	index("organization_team_organizationId_idx").on(table.organizationId),
]);

export const organization = sqliteTable("organization", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	slug: text().notNull(),
	logo: text(),
	createdAt: integer("created_at").notNull(),
	metadata: text(),
},
(table) => [
	uniqueIndex("organization_slug_uidx").on(table.slug),
	uniqueIndex("organization_slug_unique").on(table.slug),
]);

export const serviceProviderWeeklyHours = sqliteTable("service_provider_weekly_hours", {
	id: text().primaryKey().notNull(),
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProvider.id, { onDelete: "cascade" } ),
	weekday: text().notNull(),
	startTime: text("start_time").notNull(),
	endTime: text("end_time").notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const serviceProviderOffering = sqliteTable("service_provider_offering", {
	id: text().primaryKey().notNull(),
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProvider.id, { onDelete: "cascade" } ),
	name: text().notNull(),
	description: text(),
	durationMinutes: integer("duration_minutes").notNull(),
	price: real().notNull(),
	currency: text().notNull(),
	sortOrder: integer("sort_order").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const serviceProviderCredential = sqliteTable("service_provider_credential", {
	id: text().primaryKey().notNull(),
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProvider.id, { onDelete: "cascade" } ),
	title: text().notNull(),
	description: text(),
	issuerName: text("issuer_name").notNull(),
	issuerUrl: text("issuer_url"),
	validFrom: integer("valid_from"),
	validUntil: integer("valid_until"),
	evidenceUrl: text("evidence_url").notNull(),
	isPublic: integer("is_public").default(true).notNull(),
	sortOrder: integer("sort_order").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const serviceProviderTestimonial = sqliteTable("service_provider_testimonial", {
	id: text().primaryKey().notNull(),
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProvider.id, { onDelete: "cascade" } ),
	kind: text().notNull(),
	patientName: text("patient_name").notNull(),
	patientPhoto: text("patient_photo"),
	message: text(),
	videoUrl: text("video_url"),
	sortOrder: integer("sort_order").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const serviceProviderSocialLink = sqliteTable("service_provider_social_link", {
	id: text().primaryKey().notNull(),
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProvider.id, { onDelete: "cascade" } ),
	platform: text().notNull(),
	url: text().notNull(),
	sortOrder: integer("sort_order").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const serviceProviderStat = sqliteTable("service_provider_stat", {
	id: text().primaryKey().notNull(),
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProvider.id, { onDelete: "cascade" } ),
	statDefinitionId: text("stat_definition_id").notNull().references(() => serviceStatDefinition.id, { onDelete: "cascade" } ),
	value: text().notNull(),
	description: text(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const serviceProviderSpecialization = sqliteTable("service_provider_specialization", {
	id: text().primaryKey().notNull(),
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProvider.id, { onDelete: "cascade" } ),
	specializationId: text("specialization_id").notNull().references(() => serviceSpecialization.id, { onDelete: "cascade" } ),
	description: text(),
	sortOrder: integer("sort_order").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const serviceStatDefinition = sqliteTable("service_stat_definition", {
	id: text().primaryKey().notNull(),
	serviceId: text("service_id").notNull().references(() => service.id, { onDelete: "cascade" } ),
	key: text().notNull(),
	label: text().notNull(),
	description: text(),
	sortOrder: integer("sort_order").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const serviceSpecialization = sqliteTable("service_specialization", {
	id: text().primaryKey().notNull(),
	serviceId: text("service_id").notNull().references(() => service.id, { onDelete: "cascade" } ),
	key: text().notNull(),
	label: text().notNull(),
	description: text(),
	sortOrder: integer("sort_order").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const serviceProviderDateWiseSchedule = sqliteTable("service_provider_date_wise_schedule", {
	id: text().primaryKey().notNull(),
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProvider.id, { onDelete: "cascade" } ),
	date: text().notNull(),
	startTime: text("start_time"),
	endTime: text("end_time"),
	disabled: integer().default(false).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const serviceProvider = sqliteTable("service_provider", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	serviceId: text("service_id").notNull().references(() => service.id),
	username: text().notNull(),
	isPublic: integer("is_public"),
	description: text(),
	placeName: text("place_name"),
	street: text().notNull(),
	city: text().notNull(),
	state: text().notNull(),
	postalCode: text("postal_code"),
	country: text().default("India").notNull(),
	supportPhone: text("support_phone").notNull(),
	supportEmail: text("support_email").notNull(),
	yearsOfExperience: integer("years_of_experience").notNull(),
	rating: real(),
	bookingLink: text("booking_link"),
	googleMapLink: text("google_map_link"),
	timezone: text().default("Asia/Kolkata").notNull(),
	bufferBeforeMinutes: integer("buffer_before_minutes").default(0).notNull(),
	bufferAfterMinutes: integer("buffer_after_minutes").default(0).notNull(),
	opensAt: text("opens_at").default("09:00").notNull(),
	closesAt: text("closes_at").default("17:00").notNull(),
	workingDays: text("working_days").default("[\"Mon\",\"Tue\",\"Wed\",\"Thu\",\"Fri\"]").notNull(),
	status: text().default("pending").notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
},
(table) => [
	uniqueIndex("service_provider_username_unique").on(table.username),
]);

export const serviceProviderAppointment = sqliteTable("service_provider_appointment", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").references(() => user.id, { onDelete: "cascade" } ),
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProvider.id, { onDelete: "cascade" } ),
	offeringId: text("offering_id").references(() => serviceProviderOffering.id, { onDelete: "set null" } ),
	patientName: text("patient_name").notNull(),
	patientEmail: text("patient_email").notNull(),
	patientPhone: text("patient_phone").notNull(),
	notes: text(),
	startAt: integer("start_at").notNull(),
	endAt: integer("end_at").notNull(),
	status: text().default("pending").notNull(),
	requestId: text("request_id").references(() => serviceProviderAppointmentRequest.id),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const practitionerCredential = sqliteTable("practitioner_credential", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	email: text().notNull(),
	passwordHash: text("password_hash").notNull(),
	isActive: integer("is_active").default(true).notNull(),
	lastPasswordChange: text("last_password_change"),
	lastLoginAt: text("last_login_at"),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const article = sqliteTable("article", {
	id: text().primaryKey().notNull(),
	seriesId: text("series_id").references(() => articleSeries.id, { onDelete: "set null" } ),
	seriesOrder: integer("series_order"),
	slug: text().notNull(),
	title: text().notNull(),
	excerpt: text().notNull(),
	content: text().notNull(),
	contentType: text("content_type").default("markdown").notNull(),
	coverImage: text("cover_image"),
	coverImageAlt: text("cover_image_alt"),
	status: text().default("draft").notNull(),
	publishedAt: integer("published_at"),
	readingTimeMinutes: integer("reading_time_minutes"),
	viewCount: integer("view_count").default(0).notNull(),
	likeCount: integer("like_count").default(0).notNull(),
	commentCount: integer("comment_count").default(0).notNull(),
	metaDescription: text("meta_description"),
	keywords: text(),
	commentsEnabled: integer("comments_enabled").default(true).notNull(),
	isFeatured: integer("is_featured").default(false).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const articleSeries = sqliteTable("article_series", {
	id: text().primaryKey().notNull(),
	slug: text().notNull(),
	title: text().notNull(),
	description: text().notNull(),
	coverImage: text("cover_image"),
	status: text().default("draft").notNull(),
	articleCount: integer("article_count").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const articleTag = sqliteTable("article_tag", {
	id: text().primaryKey().notNull(),
	articleId: text("article_id").notNull().references(() => article.id, { onDelete: "cascade" } ),
	tagId: text("tag_id").notNull().references(() => tag.id, { onDelete: "cascade" } ),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const tag = sqliteTable("tag", {
	id: text().primaryKey().notNull(),
	slug: text().notNull(),
	name: text().notNull(),
	description: text(),
	color: text(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const articleLike = sqliteTable("article_like", {
	id: text().primaryKey().notNull(),
	articleId: text("article_id").notNull().references(() => article.id, { onDelete: "cascade" } ),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const articleComment = sqliteTable("article_comment", {
	id: text().primaryKey().notNull(),
	articleId: text("article_id").notNull().references(() => article.id, { onDelete: "cascade" } ),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	parentId: text("parent_id"),
	content: text().notNull(),
	isEdited: integer("is_edited").default(false).notNull(),
	isDeleted: integer("is_deleted").default(false).notNull(),
	replyCount: integer("reply_count").default(0).notNull(),
	likeCount: integer("like_count").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
},
(table) => [
	foreignKey(() => ({
			columns: [table.parentId],
			foreignColumns: [table.id],
			name: "article_comment_parent_id_article_comment_id_fk"
		})).onDelete("cascade"),
]);

export const articleProvider = sqliteTable("article_provider", {
	id: text().primaryKey().notNull(),
	articleId: text("article_id").notNull().references(() => article.id, { onDelete: "cascade" } ),
	providerId: text("provider_id").notNull().references(() => serviceProvider.id, { onDelete: "cascade" } ),
	role: text().default("Author").notNull(),
	isPrimary: integer("is_primary").default(false).notNull(),
	displayOrder: integer("display_order").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const articleService = sqliteTable("article_service", {
	id: text().primaryKey().notNull(),
	articleId: text("article_id").notNull().references(() => article.id, { onDelete: "cascade" } ),
	serviceId: text("service_id").notNull().references(() => service.id, { onDelete: "cascade" } ),
	isPrimary: integer("is_primary").default(false).notNull(),
	displayOrder: integer("display_order").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const articleOrganization = sqliteTable("article_organization", {
	id: text().primaryKey().notNull(),
	articleId: text("article_id").notNull().references(() => article.id, { onDelete: "cascade" } ),
	organizationId: text("organization_id").notNull().references(() => organization.id, { onDelete: "cascade" } ),
	role: text().default("Publisher").notNull(),
	displayOrder: integer("display_order").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const event = sqliteTable("event", {
	id: text().primaryKey().notNull(),
	title: text().notNull(),
	slug: text().notNull(),
	description: text().notNull(),
	fullDescription: text("full_description"),
	eventType: text("event_type").notNull(),
	format: text().default("in-person").notNull(),
	startsAt: integer("starts_at").notNull(),
	endsAt: integer("ends_at").notNull(),
	timezone: text().default("Asia/Kolkata").notNull(),
	recurrenceRule: text("recurrence_rule"),
	hasMultipleSessions: integer("has_multiple_sessions").default(false).notNull(),
	venueName: text("venue_name"),
	venueStreet: text("venue_street"),
	venueCity: text("venue_city"),
	venueState: text("venue_state"),
	venuePostalCode: text("venue_postal_code"),
	venueCountry: text("venue_country").default("India"),
	venueMapLink: text("venue_map_link"),
	virtualMeetingLink: text("virtual_meeting_link"),
	virtualPlatform: text("virtual_platform"),
	maxCapacity: integer("max_capacity"),
	currentRegistrations: integer("current_registrations").default(0).notNull(),
	registrationOpen: integer("registration_open").default(true).notNull(),
	registrationDeadline: integer("registration_deadline"),
	requiresApproval: integer("requires_approval").default(false).notNull(),
	isFree: integer("is_free").default(true).notNull(),
	price: real(),
	currency: text().default("INR"),
	earlyBirdPrice: real("early_bird_price"),
	earlyBirdDeadline: integer("early_bird_deadline"),
	imageUrl: text("image_url"),
	tags: text(),
	targetAudience: text("target_audience").default("all"),
	prerequisites: text(),
	learningOutcomes: text("learning_outcomes"),
	status: text().default("draft").notNull(),
	isPublic: integer("is_public").default(true).notNull(),
	cancellationReason: text("cancellation_reason"),
	sendReminders: integer("send_reminders").default(true).notNull(),
	reminderHoursBefore: integer("reminder_hours_before").default(24),
	issuesCertificate: integer("issues_certificate").default(false).notNull(),
	allowGuests: integer("allow_guests").default(false).notNull(),
	maxGuestsPerRegistration: integer("max_guests_per_registration").default(0),
	customRegistrationFields: text("custom_registration_fields"),
	externalRegistrationLink: text("external_registration_link"),
	websiteUrl: text("website_url"),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const eventService = sqliteTable("event_service", {
	id: text().primaryKey().notNull(),
	eventId: text("event_id").notNull().references(() => event.id, { onDelete: "cascade" } ),
	serviceId: text("service_id").notNull().references(() => service.id, { onDelete: "cascade" } ),
	isPrimaryService: integer("is_primary_service").default(false).notNull(),
	displayOrder: integer("display_order").default(0).notNull(),
	serviceContext: text("service_context"),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const eventOrganizer = sqliteTable("event_organizer", {
	id: text().primaryKey().notNull(),
	eventId: text("event_id").notNull().references(() => event.id, { onDelete: "cascade" } ),
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProvider.id, { onDelete: "cascade" } ),
	role: text().default("co-organizer").notNull(),
	eventBio: text("event_bio"),
	displayOrder: integer("display_order").default(0).notNull(),
	isPubliclyListed: integer("is_publicly_listed").default(true).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const eventRegistration = sqliteTable("event_registration", {
	id: text().primaryKey().notNull(),
	eventId: text("event_id").notNull().references(() => event.id, { onDelete: "cascade" } ),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	serviceProviderId: text("service_provider_id").references(() => serviceProvider.id, { onDelete: "set null" } ),
	status: text().default("pending").notNull(),
	registeredAt: integer("registered_at").notNull(),
	registrantName: text("registrant_name").notNull(),
	registrantEmail: text("registrant_email").notNull(),
	registrantPhone: text("registrant_phone"),
	profession: text(),
	associatedServices: text("associated_services"),
	numberOfGuests: integer("number_of_guests").default(0).notNull(),
	guestDetails: text("guest_details"),
	amountPaid: real("amount_paid"),
	currency: text().default("INR"),
	paymentStatus: text("payment_status").default("pending"),
	paymentTransactionId: text("payment_transaction_id"),
	paymentCompletedAt: integer("payment_completed_at"),
	attended: integer().default(false),
	checkedInAt: integer("checked_in_at"),
	checkedOutAt: integer("checked_out_at"),
	completed: integer().default(false),
	completedAt: integer("completed_at"),
	certificateId: text("certificate_id"),
	certificateIssuedAt: integer("certificate_issued_at"),
	customFieldResponses: text("custom_field_responses"),
	specialRequirements: text("special_requirements"),
	organizerNotes: text("organizer_notes"),
	cancellationReason: text("cancellation_reason"),
	rejectionReason: text("rejection_reason"),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const eventSession = sqliteTable("event_session", {
	id: text().primaryKey().notNull(),
	eventId: text("event_id").notNull().references(() => event.id, { onDelete: "cascade" } ),
	title: text().notNull(),
	description: text(),
	sessionNumber: integer("session_number").notNull(),
	startsAt: integer("starts_at").notNull(),
	endsAt: integer("ends_at").notNull(),
	venueName: text("venue_name"),
	venueStreet: text("venue_street"),
	venueCity: text("venue_city"),
	venueState: text("venue_state"),
	venuePostalCode: text("venue_postal_code"),
	venueCountry: text("venue_country"),
	virtualMeetingLink: text("virtual_meeting_link"),
	isOptional: integer("is_optional").default(false).notNull(),
	isCancelled: integer("is_cancelled").default(false).notNull(),
	cancellationReason: text("cancellation_reason"),
	materials: text(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const application = sqliteTable("application", {
	id: text().primaryKey().notNull(),
	title: text().notNull(),
	slug: text().notNull(),
	description: text().notNull(),
	fullDescription: text("full_description"),
	applicationType: text("application_type").default("job").notNull(),
	employmentType: text("employment_type"),
	workMode: text("work_mode").default("on-site").notNull(),
	city: text(),
	state: text(),
	country: text().default("India"),
	minExperience: integer("min_experience"),
	maxExperience: integer("max_experience"),
	requiredQualifications: text("required_qualifications").default("[]").notNull(),
	preferredQualifications: text("preferred_qualifications").default("[]").notNull(),
	showsCompensation: integer("shows_compensation").default(false).notNull(),
	minSalary: integer("min_salary"),
	maxSalary: integer("max_salary"),
	currency: text().default("INR"),
	salaryPeriod: text("salary_period"),
	acceptingApplications: integer("accepting_applications").default(true).notNull(),
	applicationDeadline: integer("application_deadline"),
	maxApplicants: integer("max_applicants"),
	currentApplicants: integer("current_applicants").default(0).notNull(),
	requiresReview: integer("requires_review").default(true).notNull(),
	requiresPlatformVerification: integer("requires_platform_verification").default(true).notNull(),
	acceptedVerificationServices: text("accepted_verification_services"),
	recommendedServiceApplicationId: text("recommended_service_application_id"),
	requiresResume: integer("requires_resume").default(true).notNull(),
	requiresCoverLetter: integer("requires_cover_letter").default(false).notNull(),
	requiresPortfolio: integer("requires_portfolio").default(false).notNull(),
	customQuestions: text("custom_questions").default("[]").notNull(),
	status: text().default("draft").notNull(),
	publishedAt: integer("published_at"),
	viewCount: integer("view_count").default(0).notNull(),
	applicationCount: integer("application_count").default(0).notNull(),
	metaDescription: text("meta_description"),
	keywords: text(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const applicationApplicant = sqliteTable("application_applicant", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" } ),
	applicationId: text("application_id").notNull().references(() => application.id, { onDelete: "cascade" } ),
	sourceServiceApplicantId: text("source_service_applicant_id"),
	fullName: text("full_name").notNull(),
	email: text().notNull(),
	phone: text().notNull(),
	city: text(),
	state: text(),
	country: text().default("India"),
	yearsOfExperience: integer("years_of_experience"),
	currentPosition: text("current_position"),
	currentCompany: text("current_company"),
	educationLevel: text("education_level"),
	qualifications: text().default("[]").notNull(),
	certifications: text().default("[]").notNull(),
	resumeUrl: text("resume_url"),
	coverLetter: text("cover_letter"),
	portfolioUrl: text("portfolio_url"),
	additionalDocuments: text("additional_documents").default("[]").notNull(),
	expectedSalary: integer("expected_salary"),
	expectedSalaryCurrency: text("expected_salary_currency").default("INR"),
	expectedSalaryPeriod: text("expected_salary_period"),
	noticePeriodDays: integer("notice_period_days"),
	availableFrom: integer("available_from"),
	customResponses: text("custom_responses").default("{}").notNull(),
	linkedinUrl: text("linkedin_url"),
	websiteUrl: text("website_url"),
	otherLinks: text("other_links").default("[]").notNull(),
	status: text().default("pending").notNull(),
	reviewNotes: text("review_notes"),
	reviewedAt: integer("reviewed_at"),
	reviewedBy: text("reviewed_by"),
	consent: integer().default(false).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const applicationService = sqliteTable("application_service", {
	id: text().primaryKey().notNull(),
	applicationId: text("application_id").notNull().references(() => application.id, { onDelete: "cascade" } ),
	serviceId: text("service_id").notNull().references(() => service.id, { onDelete: "cascade" } ),
	isPrimary: integer("is_primary").default(false).notNull(),
	displayOrder: integer("display_order").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const applicationOrganization = sqliteTable("application_organization", {
	id: text().primaryKey().notNull(),
	applicationId: text("application_id").notNull().references(() => application.id, { onDelete: "cascade" } ),
	organizationId: text("organization_id").notNull().references(() => organization.id, { onDelete: "cascade" } ),
	isPrimary: integer("is_primary").default(false).notNull(),
	displayOrder: integer("display_order").default(0).notNull(),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

export const applicationPoster = sqliteTable("application_poster", {
	id: text().primaryKey().notNull(),
	applicationId: text("application_id").notNull().references(() => application.id, { onDelete: "cascade" } ),
	serviceProviderId: text("service_provider_id").notNull().references(() => serviceProvider.id, { onDelete: "cascade" } ),
	role: text().default("contact").notNull(),
	roleDescription: text("role_description"),
	displayOrder: integer("display_order").default(0).notNull(),
	isPubliclyListed: integer("is_publicly_listed").default(true).notNull(),
	contactEmail: text("contact_email"),
	contactPhone: text("contact_phone"),
	createdAt: integer("created_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	updatedAt: integer("updated_at").default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
});

