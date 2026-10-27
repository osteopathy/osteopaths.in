import {
	queryOptions,
	type EnsureQueryDataOptions,
	type QueryClient,
	type QueryKey,
} from "@tanstack/react-query";
import { appointmentDefaultRangeFn, listAppointmentsFn } from "./appointments/functions";
import { listPaymentsFn } from "./payments/functions";
import type { AppointmentListFilters, AppointmentRecord } from "./appointments/server";
import type { PaymentListFilters, PaymentRecord } from "./payments/server";
import { getArticleFn, listArticlesFn } from "./articles/functions";
import type { ArticleRecord } from "./articles/server";
import { getClientProfileFn, listClientAppointmentsFn, listClientsFn } from "./clients/functions";
import type { ClientAppointmentView, ClientAppointmentsPage, ClientListFilters, ClientProfile, ClientRecord } from "./clients/server";
import { listEventsFn } from "./events/functions";
import type { EventRecord } from "./events/server";
import { inboxClient } from "./inbox/client";
import type { InboxData, InboxMessage } from "./inbox/types";
import { communityClient } from "./community/client";
import type { CommunityMembership, CommunityMessage } from "./community/types";
import { listOfferingsFn } from "./offerings/functions";
import type { OfferingRecord } from "./offerings/server";
import { getProviderProfileSummaryFn } from "../osteopathy/provider-profile.functions";
import type { ProviderProfileSummary } from "../osteopathy/types";
import { getProviderLocationSettingsFn } from "./locations/functions";
import type { ProviderLocationSettings } from "./locations/types";
import { getProviderAnalyticsFn } from "./analytics/functions";
import type { ProviderAnalytics } from "./analytics/types";
import { getProviderPageContentEditorFn } from "./page-content/functions";
import type { ProviderPageContentEditorData } from "./page-content/server";

export const INBOX_SUMMARY_QUERY_KEY = ["provider-app", "inbox", "summary"] as const;
export const inboxConversationQueryKey = (conversationId: string) => ["provider-app", "inbox", "conversation", conversationId] as const;

export const communityMembershipQueryKey = (service: string) => ["provider-app", "community", "membership", service] as const;
export const communityMessagesQueryKey = (service: string) => ["provider-app", "community", "messages", service] as const;

export const providerAppQueryKeys = {
	appointments: ["provider-app", "appointments"] as const,
	appointmentsWithFilters: (service: string, filters: AppointmentListFilters) => ["provider-app", "appointments", service, filters] as const,
	appointmentDefaultRange: (service: string) => ["provider-app", "appointments", "default-range", service] as const,
	payments: ["provider-app", "payments"] as const,
	paymentsWithFilters: (service: string, filters: PaymentListFilters) => ["provider-app", "payments", service, filters] as const,
	clients: ["provider-app", "clients"] as const,
	clientsWithFilters: (service: string, filters: ClientListFilters) => ["provider-app", "clients", service, filters] as const,
	client: (clientId: string) => ["provider-app", "clients", clientId] as const,
	clientAppointments: (clientId: string) => ["provider-app", "client-appointments", clientId] as const,
	clientAppointmentsWithFilters: (input: { service: string; clientId: string; view: ClientAppointmentView; limit: number; cursor?: string }) =>
		["provider-app", "client-appointments", input.service, input.clientId, input.view, input.limit, input.cursor ?? null] as const,
	offerings: ["provider-app", "offerings"] as const,
	locations: ["provider-app", "locations"] as const,
	events: ["provider-app", "events"] as const,
	articles: ["provider-app", "articles"] as const,
	article: (articleId: string) => ["provider-app", "articles", articleId] as const,
	profileSummary: ["provider-app", "profile-summary"] as const,
	analytics: (service: string, range: { from: string; to: string }) => ["provider-app", "analytics", service, range] as const,
	pageContent: ["provider-app", "page-content"] as const,
	inboxSummary: INBOX_SUMMARY_QUERY_KEY,
	inboxConversation: inboxConversationQueryKey,
	communityMembership: communityMembershipQueryKey,
	communityMessages: communityMessagesQueryKey,
} as const;

const AUTH_PRELOAD_ERRORS = new Set([
	"Please sign in to continue.",
	"No provider profile found. Complete onboarding first.",
]);

export function preloadProviderQuery<
	TQueryFnData,
	TError = Error,
	TData = TQueryFnData,
	TQueryKey extends QueryKey = QueryKey,
>(
	queryClient: QueryClient,
	options: EnsureQueryDataOptions<TQueryFnData, TError, TData, TQueryKey>,
): Promise<TData | undefined> {
	return queryClient.ensureQueryData(options).catch((error: unknown) => {
		if (error instanceof Error && AUTH_PRELOAD_ERRORS.has(error.message)) {
			return undefined;
		}
		throw error;
	});
}

export function appointmentDefaultRangeQueryOptions(service: string) {
	return queryOptions<{ from: string; to: string }>({
		queryKey: providerAppQueryKeys.appointmentDefaultRange(service),
		queryFn: () => appointmentDefaultRangeFn({ data: { service } }),
		staleTime: 15_000,
	});
}

export function appointmentsQueryOptions(service: string, filters: AppointmentListFilters) {
	return queryOptions<AppointmentRecord[]>({
		queryKey: providerAppQueryKeys.appointmentsWithFilters(service, filters),
		queryFn: () => listAppointmentsFn({ data: { service, ...filters } }) as Promise<AppointmentRecord[]>,
		staleTime: 15_000,
		gcTime: 5 * 60_000,
		refetchOnMount: true,
		refetchOnWindowFocus: true,
		placeholderData: (previous) => previous,
	});
}

export function paymentsQueryOptions(service: string, filters: PaymentListFilters) {
	return queryOptions<PaymentRecord[]>({
		queryKey: providerAppQueryKeys.paymentsWithFilters(service, filters),
		queryFn: () => listPaymentsFn({ data: { service, ...filters } }) as Promise<PaymentRecord[]>,
		staleTime: 15_000,
		gcTime: 5 * 60_000,
		refetchOnMount: true,
		refetchOnWindowFocus: true,
		placeholderData: (previous) => previous,
	});
}

export function clientsQueryOptions(service: string, filters: ClientListFilters) {
	return queryOptions<ClientRecord[]>({
		queryKey: providerAppQueryKeys.clientsWithFilters(service, filters),
		queryFn: () => listClientsFn({ data: { service, ...filters } }) as Promise<ClientRecord[]>,
		staleTime: 30_000,
		gcTime: 10 * 60_000,
		refetchOnMount: true,
		refetchOnWindowFocus: true,
		placeholderData: (previous) => previous,
	});
}

export function clientQueryOptions(service: string, clientId: string) {
	return queryOptions<ClientProfile>({
		queryKey: providerAppQueryKeys.client(clientId),
		queryFn: () => getClientProfileFn({ data: { service, clientId } }) as Promise<ClientProfile>,
	});
}

export function clientAppointmentsQueryOptions(input: {
	service: string;
	clientId: string;
	view?: ClientAppointmentView;
	limit?: number;
	cursor?: string;
}) {
	const data = { service: input.service, clientId: input.clientId, view: input.view ?? "upcoming", limit: input.limit ?? 25, cursor: input.cursor };
	return queryOptions<ClientAppointmentsPage>({
		queryKey: providerAppQueryKeys.clientAppointmentsWithFilters(data),
		queryFn: () => listClientAppointmentsFn({ data }) as Promise<ClientAppointmentsPage>,
		staleTime: 15_000,
		gcTime: 5 * 60_000,
		refetchOnMount: true,
		refetchOnWindowFocus: true,
		placeholderData: (previous) => previous,
	});
}

export function offeringsQueryOptions(service: string) {
	return queryOptions<OfferingRecord[]>({
		queryKey: providerAppQueryKeys.offerings,
		queryFn: () => listOfferingsFn({ data: { service } }),
		staleTime: 2 * 60_000,
		gcTime: 15 * 60_000,
		refetchOnMount: true,
		refetchOnWindowFocus: true,
	});
}

export function providerLocationSettingsQueryOptions(service: string) {
	return queryOptions<ProviderLocationSettings>({
		queryKey: providerAppQueryKeys.locations,
		queryFn: () => getProviderLocationSettingsFn({ data: { service } }),
	});
}

export function eventsQueryOptions(service: string) {
	return queryOptions<EventRecord[]>({
		queryKey: providerAppQueryKeys.events,
		queryFn: () => listEventsFn({ data: { service } }),
		staleTime: 5 * 60_000,
		gcTime: 30 * 60_000,
		refetchOnMount: false,
		refetchOnWindowFocus: false,
	});
}

export function articlesQueryOptions(service: string) {
	return queryOptions<ArticleRecord[]>({
		queryKey: providerAppQueryKeys.articles,
		queryFn: () => listArticlesFn({ data: { service } }),
		staleTime: 5 * 60_000,
		gcTime: 30 * 60_000,
		refetchOnMount: false,
		refetchOnWindowFocus: false,
	});
}

export function articleQueryOptions(service: string, articleId: string) {
	return queryOptions<ArticleRecord>({
		queryKey: providerAppQueryKeys.article(articleId),
		queryFn: () => getArticleFn({ data: { service, id: articleId } }) as Promise<ArticleRecord>,
	});
}

export function profileSummaryQueryOptions(service: string) {
	return queryOptions<ProviderProfileSummary>({
		queryKey: providerAppQueryKeys.profileSummary,
		queryFn: () => getProviderProfileSummaryFn({ data: { service } }),
		staleTime: 10 * 60_000,
		gcTime: 30 * 60_000,
		refetchOnMount: false,
		refetchOnWindowFocus: false,
	});
}

export function analyticsQueryOptions(
	service: string,
	range: { from: string; to: string },
	loadAnalytics: typeof getProviderAnalyticsFn = getProviderAnalyticsFn,
) {
	return queryOptions<ProviderAnalytics>({
		queryKey: providerAppQueryKeys.analytics(service, range),
		queryFn: () => loadAnalytics({ data: { service, ...range } }) as Promise<ProviderAnalytics>,
		staleTime: 0,
		gcTime: 5 * 60_000,
		refetchOnMount: false,
		refetchOnWindowFocus: false,
	});
}

export function providerPageContentQueryOptions(service: string) {
	return queryOptions<ProviderPageContentEditorData>({
		queryKey: providerAppQueryKeys.pageContent,
		queryFn: () => getProviderPageContentEditorFn({ data: { service } }) as Promise<ProviderPageContentEditorData>,
		staleTime: 30_000,
	});
}

export function inboxSummaryQueryOptions(service: string) {
	return queryOptions<InboxData>({
		queryKey: providerAppQueryKeys.inboxSummary,
		queryFn: () => inboxClient.listInbox(service),
	});
}

export function inboxConversationQueryOptions(service: string, conversationId: string) {
	return queryOptions<InboxMessage[]>({
		queryKey: providerAppQueryKeys.inboxConversation(conversationId),
		queryFn: () => inboxClient.listConversationHistory(service, conversationId),
	});
}

export function communityMembershipQueryOptions(service: string) {
	return queryOptions<CommunityMembership>({
		queryKey: providerAppQueryKeys.communityMembership(service),
		queryFn: () => communityClient.getMembership(service),
	});
}

export function communityMessagesQueryOptions(service: string) {
	return queryOptions<CommunityMessage[]>({
		queryKey: providerAppQueryKeys.communityMessages(service),
		queryFn: () => communityClient.listMessages(service),
	});
}
