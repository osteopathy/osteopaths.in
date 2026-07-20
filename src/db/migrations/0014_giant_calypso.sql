ALTER TABLE `service_provider` RENAME COLUMN "clinic_name" TO "place_name";--> statement-breakpoint
ALTER TABLE `service_provider` RENAME COLUMN "clinic_street" TO "street";--> statement-breakpoint
ALTER TABLE `service_provider` RENAME COLUMN "clinic_city" TO "city";--> statement-breakpoint
ALTER TABLE `service_provider` RENAME COLUMN "clinic_state" TO "state";--> statement-breakpoint
ALTER TABLE `service_provider` RENAME COLUMN "clinic_postal_code" TO "postal_code";--> statement-breakpoint
ALTER TABLE `service_provider` RENAME COLUMN "clinic_country" TO "country";--> statement-breakpoint
ALTER TABLE `service_provider` RENAME COLUMN "patients_treated" TO "rating";--> statement-breakpoint
CREATE TABLE `organization_member` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`user_id` text NOT NULL,
	`role` text DEFAULT 'member' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `organization_member_organizationId_idx` ON `organization_member` (`organization_id`);--> statement-breakpoint
CREATE INDEX `organization_member_userId_idx` ON `organization_member` (`user_id`);--> statement-breakpoint
CREATE TABLE `organization_invitation` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`email` text NOT NULL,
	`role` text,
	`team_id` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`inviter_id` text NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`inviter_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `organization_invitation_organizationId_idx` ON `organization_invitation` (`organization_id`);--> statement-breakpoint
CREATE INDEX `organization_invitation_email_idx` ON `organization_invitation` (`email`);--> statement-breakpoint
CREATE TABLE `organization_team_member` (
	`id` text PRIMARY KEY NOT NULL,
	`team_id` text NOT NULL,
	`user_id` text NOT NULL,
	`created_at` integer,
	FOREIGN KEY (`team_id`) REFERENCES `organization_team`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `organization_team_member_teamId_idx` ON `organization_team_member` (`team_id`);--> statement-breakpoint
CREATE INDEX `organization_team_member_userId_idx` ON `organization_team_member` (`user_id`);--> statement-breakpoint
CREATE TABLE `organization_team` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`organization_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `organization_team_organizationId_idx` ON `organization_team` (`organization_id`);--> statement-breakpoint
CREATE TABLE `organization` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`logo` text,
	`created_at` integer NOT NULL,
	`metadata` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `organization_slug_unique` ON `organization` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `organization_slug_uidx` ON `organization` (`slug`);--> statement-breakpoint
CREATE TABLE `service_provider_stat` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`stat_definition_id` text NOT NULL,
	`value` text NOT NULL,
	`description` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`stat_definition_id`) REFERENCES `service_stat_definition`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `service_provider_specialization` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`specialization_id` text NOT NULL,
	`description` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`specialization_id`) REFERENCES `service_specialization`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `service_stat_definition` (
	`id` text PRIMARY KEY NOT NULL,
	`service_id` text NOT NULL,
	`key` text NOT NULL,
	`label` text NOT NULL,
	`description` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `service_specialization` (
	`id` text PRIMARY KEY NOT NULL,
	`service_id` text NOT NULL,
	`key` text NOT NULL,
	`label` text NOT NULL,
	`description` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `service_application` (
	`id` text PRIMARY KEY NOT NULL,
	`service_id` text NOT NULL,
	`name` text NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`fields` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `service_applicants` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`application_id` text NOT NULL,
	`responses` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`application_id`) REFERENCES `service_application`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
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
ALTER TABLE `service_provider` ALTER COLUMN "rating" TO "rating" real;--> statement-breakpoint
CREATE UNIQUE INDEX `user_session_token_unique` ON `user_session` (`token`);--> statement-breakpoint
CREATE INDEX `session_userId_idx` ON `user_session` (`user_id`);--> statement-breakpoint
CREATE INDEX `account_userId_idx` ON `user_account` (`user_id`);--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `user_verification` (`identifier`);--> statement-breakpoint
CREATE UNIQUE INDEX `service_provider_username_unique` ON `service_provider` (`username`);--> statement-breakpoint
ALTER TABLE `user_session` ADD `active_organization_id` text;--> statement-breakpoint
ALTER TABLE `user_session` ADD `active_team_id` text;--> statement-breakpoint
ALTER TABLE `service` ADD `organization_id` text REFERENCES organization(id);