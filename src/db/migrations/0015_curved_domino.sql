ALTER TABLE `service` ADD `slug` text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `service_slug_unique` ON `service` (`slug`);--> statement-breakpoint
ALTER TABLE `service_application` ADD `slug` text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `service_application_service_slug_uidx` ON `service_application` (`service_id`,`slug`);