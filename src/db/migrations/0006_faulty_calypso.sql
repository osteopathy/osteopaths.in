ALTER TABLE `user_application` ADD `credentials` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `user_application` ADD `working_days` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `user_application` DROP COLUMN `document_urls`;