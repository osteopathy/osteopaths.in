ALTER TABLE `service_applicants` ADD `resulting_provider_id` text;--> statement-breakpoint
ALTER TABLE `application` ADD `requires_platform_verification` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `application` ADD `accepted_verification_services` text;--> statement-breakpoint
ALTER TABLE `application` ADD `recommended_service_application_id` text;--> statement-breakpoint
ALTER TABLE `application_applicant` ADD `source_service_applicant_id` text;