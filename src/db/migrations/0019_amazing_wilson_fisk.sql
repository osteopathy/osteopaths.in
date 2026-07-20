ALTER TABLE `service_event` RENAME TO `article_service`;--> statement-breakpoint
ALTER TABLE `service_event_organizer` RENAME TO `article_organization`;--> statement-breakpoint
ALTER TABLE `service_event_registration` RENAME TO `event_registration`;--> statement-breakpoint
ALTER TABLE `service_event_session` RENAME TO `event_session`;--> statement-breakpoint
CREATE TABLE `article_provider` (
	`id` text PRIMARY KEY NOT NULL,
	`article_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`role` text DEFAULT 'Author' NOT NULL,
	`is_primary` integer DEFAULT false NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`article_id`) REFERENCES `article`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `event` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`description` text NOT NULL,
	`full_description` text,
	`event_type` text NOT NULL,
	`format` text DEFAULT 'in-person' NOT NULL,
	`starts_at` integer NOT NULL,
	`ends_at` integer NOT NULL,
	`timezone` text DEFAULT 'Asia/Kolkata' NOT NULL,
	`recurrence_rule` text,
	`has_multiple_sessions` integer DEFAULT false NOT NULL,
	`venue_name` text,
	`venue_street` text,
	`venue_city` text,
	`venue_state` text,
	`venue_postal_code` text,
	`venue_country` text DEFAULT 'India',
	`venue_map_link` text,
	`virtual_meeting_link` text,
	`virtual_platform` text,
	`max_capacity` integer,
	`current_registrations` integer DEFAULT 0 NOT NULL,
	`registration_open` integer DEFAULT true NOT NULL,
	`registration_deadline` integer,
	`requires_approval` integer DEFAULT false NOT NULL,
	`is_free` integer DEFAULT true NOT NULL,
	`price` real,
	`currency` text DEFAULT 'INR',
	`early_bird_price` real,
	`early_bird_deadline` integer,
	`image_url` text,
	`tags` text,
	`target_audience` text DEFAULT 'all',
	`prerequisites` text,
	`learning_outcomes` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`is_public` integer DEFAULT true NOT NULL,
	`cancellation_reason` text,
	`send_reminders` integer DEFAULT true NOT NULL,
	`reminder_hours_before` integer DEFAULT 24,
	`issues_certificate` integer DEFAULT false NOT NULL,
	`allow_guests` integer DEFAULT false NOT NULL,
	`max_guests_per_registration` integer DEFAULT 0,
	`custom_registration_fields` text,
	`external_registration_link` text,
	`website_url` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `event_slug_unique` ON `event` (`slug`);--> statement-breakpoint
CREATE TABLE `event_service` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`service_id` text NOT NULL,
	`is_primary_service` integer DEFAULT false NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`service_context` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `event`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `event_service_event_service_uidx` ON `event_service` (`event_id`,`service_id`);--> statement-breakpoint
CREATE TABLE `event_organizer` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`service_provider_id` text NOT NULL,
	`role` text DEFAULT 'co-organizer' NOT NULL,
	`event_bio` text,
	`display_order` integer DEFAULT 0 NOT NULL,
	`is_publicly_listed` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `event`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
DROP TABLE `article_co_author`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_article_service` (
	`id` text PRIMARY KEY NOT NULL,
	`article_id` text NOT NULL,
	`service_id` text NOT NULL,
	`is_primary` integer DEFAULT false NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`article_id`) REFERENCES `article`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_article_service`("id", "article_id", "service_id", "is_primary", "display_order", "created_at", "updated_at") SELECT "id", "article_id", "service_id", "is_primary", "display_order", "created_at", "updated_at" FROM `article_service`;--> statement-breakpoint
DROP TABLE `article_service`;--> statement-breakpoint
ALTER TABLE `__new_article_service` RENAME TO `article_service`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
DROP INDEX "user_session_token_unique";--> statement-breakpoint
DROP INDEX "session_userId_idx";--> statement-breakpoint
DROP INDEX "account_userId_idx";--> statement-breakpoint
DROP INDEX "verification_identifier_idx";--> statement-breakpoint
DROP INDEX "organization_member_organizationId_idx";--> statement-breakpoint
DROP INDEX "organization_member_userId_idx";--> statement-breakpoint
DROP INDEX "organization_invitation_organizationId_idx";--> statement-breakpoint
DROP INDEX "organization_invitation_email_idx";--> statement-breakpoint
DROP INDEX "organization_team_member_teamId_idx";--> statement-breakpoint
DROP INDEX "organization_team_member_userId_idx";--> statement-breakpoint
DROP INDEX "organization_team_organizationId_idx";--> statement-breakpoint
DROP INDEX "organization_slug_unique";--> statement-breakpoint
DROP INDEX "organization_slug_uidx";--> statement-breakpoint
DROP INDEX "service_provider_username_unique";--> statement-breakpoint
DROP INDEX "service_slug_unique";--> statement-breakpoint
DROP INDEX "service_application_service_slug_uidx";--> statement-breakpoint
DROP INDEX "article_slug_unique";--> statement-breakpoint
DROP INDEX "article_series_slug_unique";--> statement-breakpoint
DROP INDEX "tag_slug_unique";--> statement-breakpoint
DROP INDEX "event_slug_unique";--> statement-breakpoint
DROP INDEX "event_service_event_service_uidx";--> statement-breakpoint
ALTER TABLE `article_organization` ALTER COLUMN "role" TO "role" text NOT NULL DEFAULT 'Publisher';--> statement-breakpoint
CREATE UNIQUE INDEX `user_session_token_unique` ON `user_session` (`token`);--> statement-breakpoint
CREATE INDEX `session_userId_idx` ON `user_session` (`user_id`);--> statement-breakpoint
CREATE INDEX `account_userId_idx` ON `user_account` (`user_id`);--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `user_verification` (`identifier`);--> statement-breakpoint
CREATE INDEX `organization_member_organizationId_idx` ON `organization_member` (`organization_id`);--> statement-breakpoint
CREATE INDEX `organization_member_userId_idx` ON `organization_member` (`user_id`);--> statement-breakpoint
CREATE INDEX `organization_invitation_organizationId_idx` ON `organization_invitation` (`organization_id`);--> statement-breakpoint
CREATE INDEX `organization_invitation_email_idx` ON `organization_invitation` (`email`);--> statement-breakpoint
CREATE INDEX `organization_team_member_teamId_idx` ON `organization_team_member` (`team_id`);--> statement-breakpoint
CREATE INDEX `organization_team_member_userId_idx` ON `organization_team_member` (`user_id`);--> statement-breakpoint
CREATE INDEX `organization_team_organizationId_idx` ON `organization_team` (`organization_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `organization_slug_unique` ON `organization` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `organization_slug_uidx` ON `organization` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `service_provider_username_unique` ON `service_provider` (`username`);--> statement-breakpoint
CREATE UNIQUE INDEX `service_slug_unique` ON `service` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `service_application_service_slug_uidx` ON `service_application` (`service_id`,`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `article_slug_unique` ON `article` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `article_series_slug_unique` ON `article_series` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `tag_slug_unique` ON `tag` (`slug`);--> statement-breakpoint
ALTER TABLE `article_organization` ADD `article_id` text NOT NULL REFERENCES article(id);--> statement-breakpoint
ALTER TABLE `article_organization` ADD `organization_id` text NOT NULL REFERENCES organization(id);--> statement-breakpoint
ALTER TABLE `article_organization` DROP COLUMN `event_id`;--> statement-breakpoint
ALTER TABLE `article_organization` DROP COLUMN `service_provider_id`;--> statement-breakpoint
ALTER TABLE `article_organization` DROP COLUMN `event_bio`;--> statement-breakpoint
ALTER TABLE `article_organization` DROP COLUMN `is_publicly_listed`;--> statement-breakpoint
CREATE TABLE `__new_event_registration` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`user_id` text NOT NULL,
	`service_provider_id` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`registered_at` integer NOT NULL,
	`registrant_name` text NOT NULL,
	`registrant_email` text NOT NULL,
	`registrant_phone` text,
	`profession` text,
	`associated_services` text,
	`number_of_guests` integer DEFAULT 0 NOT NULL,
	`guest_details` text,
	`amount_paid` real,
	`currency` text DEFAULT 'INR',
	`payment_status` text DEFAULT 'pending',
	`payment_transaction_id` text,
	`payment_completed_at` integer,
	`attended` integer DEFAULT false,
	`checked_in_at` integer,
	`checked_out_at` integer,
	`completed` integer DEFAULT false,
	`completed_at` integer,
	`certificate_id` text,
	`certificate_issued_at` integer,
	`custom_field_responses` text,
	`special_requirements` text,
	`organizer_notes` text,
	`cancellation_reason` text,
	`rejection_reason` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `event`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
INSERT INTO `__new_event_registration`("id", "event_id", "user_id", "service_provider_id", "status", "registered_at", "registrant_name", "registrant_email", "registrant_phone", "profession", "associated_services", "number_of_guests", "guest_details", "amount_paid", "currency", "payment_status", "payment_transaction_id", "payment_completed_at", "attended", "checked_in_at", "checked_out_at", "completed", "completed_at", "certificate_id", "certificate_issued_at", "custom_field_responses", "special_requirements", "organizer_notes", "cancellation_reason", "rejection_reason", "created_at", "updated_at") SELECT "id", "event_id", "user_id", "service_provider_id", "status", "registered_at", "registrant_name", "registrant_email", "registrant_phone", "profession", "associated_services", "number_of_guests", "guest_details", "amount_paid", "currency", "payment_status", "payment_transaction_id", "payment_completed_at", "attended", "checked_in_at", "checked_out_at", "completed", "completed_at", "certificate_id", "certificate_issued_at", "custom_field_responses", "special_requirements", "organizer_notes", "cancellation_reason", "rejection_reason", "created_at", "updated_at" FROM `event_registration`;--> statement-breakpoint
DROP TABLE `event_registration`;--> statement-breakpoint
ALTER TABLE `__new_event_registration` RENAME TO `event_registration`;--> statement-breakpoint
CREATE TABLE `__new_event_session` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`session_number` integer NOT NULL,
	`starts_at` integer NOT NULL,
	`ends_at` integer NOT NULL,
	`venue_name` text,
	`venue_street` text,
	`venue_city` text,
	`venue_state` text,
	`venue_postal_code` text,
	`venue_country` text,
	`virtual_meeting_link` text,
	`is_optional` integer DEFAULT false NOT NULL,
	`is_cancelled` integer DEFAULT false NOT NULL,
	`cancellation_reason` text,
	`materials` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `event`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_event_session`("id", "event_id", "title", "description", "session_number", "starts_at", "ends_at", "venue_name", "venue_street", "venue_city", "venue_state", "venue_postal_code", "venue_country", "virtual_meeting_link", "is_optional", "is_cancelled", "cancellation_reason", "materials", "created_at", "updated_at") SELECT "id", "event_id", "title", "description", "session_number", "starts_at", "ends_at", "venue_name", "venue_street", "venue_city", "venue_state", "venue_postal_code", "venue_country", "virtual_meeting_link", "is_optional", "is_cancelled", "cancellation_reason", "materials", "created_at", "updated_at" FROM `event_session`;--> statement-breakpoint
DROP TABLE `event_session`;--> statement-breakpoint
ALTER TABLE `__new_event_session` RENAME TO `event_session`;--> statement-breakpoint
ALTER TABLE `article` DROP COLUMN `service_id`;--> statement-breakpoint
ALTER TABLE `article` DROP COLUMN `author_id`;--> statement-breakpoint
ALTER TABLE `article` DROP COLUMN `allow_co_authors`;--> statement-breakpoint
ALTER TABLE `article_series` DROP COLUMN `service_id`;--> statement-breakpoint
ALTER TABLE `article_series` DROP COLUMN `creator_id`;--> statement-breakpoint
ALTER TABLE `tag` DROP COLUMN `service_id`;