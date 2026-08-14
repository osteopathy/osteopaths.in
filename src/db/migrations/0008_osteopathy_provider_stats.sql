CREATE UNIQUE INDEX IF NOT EXISTS "service_provider_stat_definition_unique"
ON "service_provider_stat" ("service_provider_id", "stat_definition_id");
--> statement-breakpoint
INSERT OR IGNORE INTO "service_stat_definition"
	("id", "service_id", "key", "label", "description", "sort_order")
SELECT
	'osteopathy_patients_treated',
	"id",
	'patients_treated',
	'Patients treated',
	'The total number of patients treated to date.',
	0
FROM "service"
WHERE "slug" = 'osteopathy';
