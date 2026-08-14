CREATE TABLE IF NOT EXISTS "service_provider_page_content_revision" (
	"id" text PRIMARY KEY NOT NULL,
	"service_provider_id" text NOT NULL REFERENCES "service_provider"("id") ON DELETE cascade,
	"revision_number" integer NOT NULL,
	"about" text DEFAULT '' NOT NULL,
	"approach" text DEFAULT '' NOT NULL,
	"faqs" text DEFAULT '[]' NOT NULL,
	"created_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	"updated_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "service_provider_page_content_revision_number_unique"
ON "service_provider_page_content_revision" ("service_provider_id", "revision_number");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "service_provider_page_content" (
	"id" text PRIMARY KEY NOT NULL,
	"service_provider_id" text NOT NULL UNIQUE REFERENCES "service_provider"("id") ON DELETE cascade,
	"live_revision_id" text REFERENCES "service_provider_page_content_revision"("id") ON DELETE restrict,
	"created_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	"updated_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
INSERT OR IGNORE INTO "service_provider_page_content" ("id", "service_provider_id")
SELECT "id" || '_page_content', "id" FROM "service_provider";
--> statement-breakpoint
INSERT OR IGNORE INTO "service_provider_page_content_revision"
	("id", "service_provider_id", "revision_number", "about", "approach", "faqs")
SELECT
	"id" || '_page_content_revision_1',
	"id",
	1,
	COALESCE("description", ''),
	'',
	'[{"question":"What should I expect at my first appointment?","answer":"Your osteopath will begin with a conversation about your health history, followed by a hands-on assessment. Treatment often begins the same day."},{"question":"Do I need a referral to book?","answer":"No referral is required. Contact the practice directly to arrange your appointment."},{"question":"What should I wear?","answer":"Loose, comfortable clothing that lets you move freely is best."},{"question":"What are your hours?","answer":"Contact the practice for current opening hours."},{"question":"What if I need to reschedule?","answer":"Get in touch as early as you can using the contact details above."}]'
FROM "service_provider";
--> statement-breakpoint
UPDATE "service_provider_page_content"
SET "live_revision_id" = "service_provider_id" || '_page_content_revision_1'
WHERE "live_revision_id" IS NULL;
