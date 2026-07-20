import { index, integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { serviceProviderTable } from "../provider";
import { serviceProviderClientTable } from "./index";
import { serviceProviderAppointmentTable } from "../provider/appointment";

/**
 * Provider-private rating and feedback entries linked to a client.
 * These can be authored by either client or provider and optionally tied to
 * a specific appointment.
 */
export const serviceProviderClientReviewTable = createTable(
	"service_provider_client_review",
	{
		id,
		serviceProviderId: text("service_provider_id")
			.notNull()
			.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
		clientId: text("client_id")
			.notNull()
			.references(() => serviceProviderClientTable.id, { onDelete: "cascade" }),
		appointmentId: text("appointment_id").references(() => serviceProviderAppointmentTable.id, {
			onDelete: "set null"
		}),
		authorRole: text("author_role", { enum: ["client", "provider"] })
			.notNull()
			.default("client"),
		rating: integer("rating").notNull(),
		title: text("title"),
		feedback: text("feedback"),
		visibility: text("visibility", { enum: ["private", "public"] })
			.notNull()
			.default("private"),
		status: text("status", { enum: ["submitted", "published", "hidden", "archived"] })
			.notNull()
			.default("submitted"),
		...timestamps
	},
	(table) => [
		index("service_provider_client_review_provider_idx").on(table.serviceProviderId),
		index("service_provider_client_review_client_idx").on(table.clientId),
		index("service_provider_client_review_appointment_idx").on(table.appointmentId),
		index("service_provider_client_review_status_idx").on(table.status)
	]
);

export type ServiceProviderClientReview = InferSelectModel<typeof serviceProviderClientReviewTable>;

export const serviceProviderClientReviewRelation = relations(
	serviceProviderClientReviewTable,
	({ one }) => ({
		serviceProvider: one(serviceProviderTable, {
			fields: [serviceProviderClientReviewTable.serviceProviderId],
			references: [serviceProviderTable.id]
		}),
		client: one(serviceProviderClientTable, {
			fields: [serviceProviderClientReviewTable.clientId],
			references: [serviceProviderClientTable.id]
		}),
		appointment: one(serviceProviderAppointmentTable, {
			fields: [serviceProviderClientReviewTable.appointmentId],
			references: [serviceProviderAppointmentTable.id]
		})
	})
);
