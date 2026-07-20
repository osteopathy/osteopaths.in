ALTER TABLE `user_application` RENAME COLUMN "clinic_address" TO "clinic_street";--> statement-breakpoint
ALTER TABLE `user_application` ADD `clinic_city` text NOT NULL;--> statement-breakpoint
ALTER TABLE `user_application` ADD `clinic_state` text NOT NULL;--> statement-breakpoint
ALTER TABLE `user_application` ADD `clinic_postal_code` text;--> statement-breakpoint
ALTER TABLE `user_application` ADD `clinic_country` text DEFAULT 'India' NOT NULL;