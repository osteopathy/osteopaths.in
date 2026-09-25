import { createTable, id, timestamps } from '../../utils';
import { relations, sql, type InferSelectModel } from 'drizzle-orm';
import { integer, text } from 'drizzle-orm/sqlite-core';
import { userSessionTable } from './session';
import { studentTable } from '../student';
import { serviceProviderTable } from '../service/provider';
import { userNotificationSubscriptionTable } from '../notification/subscription';
import { serviceSubscriptionTable } from '../service/subscription';
import { serviceProviderAppointmentTable } from '../service/provider/appointment';
import { accountTable } from './account';
import { organizationMemberTable } from '../organization/member';
import { organizationInvitationTable } from '../organization/invitation';
import { organizationTeamMemberTable } from '../organization/team_member';
import { feedbackTable } from '../feedback';

export const userTable = createTable('user', {
	id,
	name: text('name').notNull(),
	email: text('email').notNull(),
	phone: text('phone').unique(),
	emailVerified: integer('email_verified', { mode: 'boolean' }).default(false).notNull(),
	phoneVerified: integer('phone_verified', { mode: 'boolean' }).default(false).notNull(),
	image: text('image'),
	isAnonymous: integer('is_anonymous', { mode: 'boolean' }).default(false),
	status: text('status', { enum: ['verified', 'idle'] }),
	metadata: text('metadata', { mode: 'json' }).$type<{
		server_provider_id?: string;
		student_id?: string;
	}>(),
	role: text('role', { enum: ['user', 'admin', 'service_provider', 'student'] }).default('user'),
	...timestamps
});

export type User = InferSelectModel<typeof userTable>;

export const userRelation = relations(userTable, ({ one, many }) => ({
	sessions: many(userSessionTable),
	accounts: many(accountTable),
	student: one(studentTable, {
		fields: [userTable.id],
		references: [studentTable.userId]
	}),
	serviceProviders: many(serviceProviderTable),
	serviceSubscriptions: many(serviceSubscriptionTable),
	appointments: many(serviceProviderAppointmentTable),
	userNotifications: many(userNotificationSubscriptionTable),
	userNotificationSubscriptions: many(userNotificationSubscriptionTable),
	organizationMemberships: many(organizationMemberTable),
	organizationInvitations: many(organizationInvitationTable),
	organizationTeamMemberships: many(organizationTeamMemberTable),
	feedbacks: many(feedbackTable)
}));
