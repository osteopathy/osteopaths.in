import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from ".";
import { relations, type InferSelectModel } from "drizzle-orm";

/** A patient testimonial — written (`message`/`patientPhoto`) or video
 * (`videoUrl`) — merged into one table since both are the same entity. */
export const serviceProviderTestimonialTable = createTable("service_provider_testimonial", {
	id,
	serviceProviderId: text("service_provider_id")
		.notNull()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	kind: text("kind", { enum: ["text", "video"] }).notNull(),
	patientName: text("patient_name").notNull(),
	patientPhoto: text("patient_photo"),
	message: text("message"),
	videoUrl: text("video_url"),
	sortOrder: integer("sort_order").notNull().default(0),
	...timestamps
});

export type ServiceProviderTestimonial = InferSelectModel<typeof serviceProviderTestimonialTable>;

export const serviceProviderTestimonialRelation = relations(serviceProviderTestimonialTable, ({ one }) => ({
	serviceProvider: one(serviceProviderTable, {
		fields: [serviceProviderTestimonialTable.serviceProviderId],
		references: [serviceProviderTable.id]
	})
}));
