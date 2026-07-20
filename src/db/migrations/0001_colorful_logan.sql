ALTER TABLE `account` RENAME TO `user_account`;--> statement-breakpoint
ALTER TABLE `verification` RENAME TO `user_verification`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_user_account` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`user_id` text NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` integer,
	`refresh_token_expires_at` integer,
	`scope` text,
	`password` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_user_account`("id", "account_id", "provider_id", "user_id", "access_token", "refresh_token", "id_token", "access_token_expires_at", "refresh_token_expires_at", "scope", "password", "created_at", "updated_at") SELECT "id", "account_id", "provider_id", "user_id", "access_token", "refresh_token", "id_token", "access_token_expires_at", "refresh_token_expires_at", "scope", "password", "created_at", "updated_at" FROM `user_account`;--> statement-breakpoint
DROP TABLE `user_account`;--> statement-breakpoint
ALTER TABLE `__new_user_account` RENAME TO `user_account`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `account_userId_idx` ON `user_account` (`user_id`);--> statement-breakpoint
DROP INDEX "user_session_token_unique";--> statement-breakpoint
DROP INDEX "session_userId_idx";--> statement-breakpoint
DROP INDEX "account_userId_idx";--> statement-breakpoint
DROP INDEX "verification_identifier_idx";--> statement-breakpoint
DROP INDEX "service_provider_username_unique";--> statement-breakpoint
ALTER TABLE `user_application` ALTER COLUMN "clinic_name" TO "clinic_name" text;--> statement-breakpoint
CREATE UNIQUE INDEX `user_session_token_unique` ON `user_session` (`token`);--> statement-breakpoint
CREATE INDEX `session_userId_idx` ON `user_session` (`user_id`);--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `user_verification` (`identifier`);--> statement-breakpoint
CREATE UNIQUE INDEX `service_provider_username_unique` ON `service_provider` (`username`);--> statement-breakpoint
ALTER TABLE `user_application` ADD `username` text NOT NULL;--> statement-breakpoint
ALTER TABLE `user_application` ADD `description` text;--> statement-breakpoint
ALTER TABLE `user_application` ADD `clinic_phone` text NOT NULL;--> statement-breakpoint
ALTER TABLE `user_application` ADD `clinic_email` text NOT NULL;--> statement-breakpoint
ALTER TABLE `user_application` ADD `patients_treated` integer NOT NULL;--> statement-breakpoint
ALTER TABLE `user_application` ADD `testimonials` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `user_application` DROP COLUMN `phone`;--> statement-breakpoint
ALTER TABLE `user_application` DROP COLUMN `location`;--> statement-breakpoint
ALTER TABLE `user_application` DROP COLUMN `is_accepting_patients`;--> statement-breakpoint
ALTER TABLE `user_application` DROP COLUMN `specialties`;