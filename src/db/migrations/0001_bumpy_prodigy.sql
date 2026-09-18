CREATE TABLE `service_audit_log` (
	`id` text PRIMARY KEY NOT NULL,
	`actor_user_id` text NOT NULL,
	`service_id` text NOT NULL,
	`action` text NOT NULL,
	`reason` text,
	`before_status` text,
	`after_status` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `service_audit_log_service_id_idx` ON `service_audit_log` (`service_id`);--> statement-breakpoint
CREATE INDEX `service_audit_log_actor_user_id_idx` ON `service_audit_log` (`actor_user_id`);--> statement-breakpoint
ALTER TABLE `service` ADD `status` text DEFAULT 'draft' NOT NULL;
