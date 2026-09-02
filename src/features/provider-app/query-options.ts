import {
	queryOptions,
	type EnsureQueryDataOptions,
	type QueryClient,
	type QueryKey,
} from "@tanstack/react-query";
import { listAppointmentsFn } from "./appointments/functions";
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

export const providerAppQueryKeys = {
	appointments: ["provider-app", "appointments"] as const,
	appointmentsWithFilters: (filters: AppointmentListFilters) => ["provider-app", "appointments", filters] as const,
	payments: ["provider-app", "payments"] as const,
	paymentsWithFilters: (filters: PaymentListFilters) => ["provider-app", "payments", filters] as const,
	clients: ["provider-app", "clients"] as const,
	clientsWithFilters: (filters: ClientListFilters) => ["provider-app", "clients", filters] as const,
	client: (clientId: string) => ["provider-app", "clients", clientId] as const,
	clientAppointments: (clientId: string) => ["provider-app", "client-appointments", clientId] as const,
	clientAppointmentsWithFilters: (input: { clientId: string; view: ClientAppointmentView; limit: number; cursor?: string }) =>
		["provider-app", "client-appointments", input.clientId, input.view, input.limit, input.cursor ?? null] as const,
	offerings: ["provider-app", "offerings"] as const,
	locations: ["provider-app", "locations"] as const,
	events: ["provider-app", "events"] as const,
	articles: ["provider-app", "articles"] as const,
	article: (articleId: string) => ["provider-app", "articles", articleId] as const,
	profileSummary: ["provider-app", "profile-summary"] as const,
	analytics: (range: { from: string; to: string }) => ["provider-app", "analytics", range] as const,
	pageContent: ["provider-app", "page-content"] as const,
	inboxSummary: INBOX_SUMMARY_QUERY_KEY,
	inboxConversation: inboxConversationQueryKey,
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

export function appointmentsQueryOptions(filters: AppointmentListFilters) {
	return queryOptions<AppointmentRecord[]>({
		queryKey: providerAppQueryKeys.appointmentsWithFilters(filters),
		queryFn: () => listAppointmentsFn({ data: filters }) as Promise<AppointmentRecord[]>,
		staleTime: 15_000,
		gcTime: 5 * 60_000,
		refetchOnMount: true,
		refetchOnWindowFocus: true,
		placeholderData: (previous) => previous,
	});
}

export function paymentsQueryOptions(filters: PaymentListFilters) {
	return queryOptions<PaymentRecord[]>({
		queryKey: providerAppQueryKeys.paymentsWithFilters(filters),
		queryFn: () => listPaymentsFn({ data: filters }) as Promise<PaymentRecord[]>,
		staleTime: 15_000,
		gcTime: 5 * 60_000,
		refetchOnMount: true,
		refetchOnWindowFocus: true,
		placeholderData: (previous) => previous,
	});
}

export function clientsQueryOptions(filters: ClientListFilters) {
	return queryOptions<ClientRecord[]>({
		queryKey: providerAppQueryKeys.clientsWithFilters(filters),
		queryFn: () => listClientsFn({ data: filters }) as Promise<ClientRecord[]>,
		staleTime: 30_000,
		gcTime: 10 * 60_000,
		refetchOnMount: true,
		refetchOnWindowFocus: true,
		placeholderData: (previous) => previous,
	});
}

export function clientQueryOptions(clientId: string) {
	return queryOptions<ClientProfile>({
		queryKey: providerAppQueryKeys.client(clientId),
		queryFn: () => getClientProfileFn({ data: { clientId } }) as Promise<ClientProfile>,
	});
}

export function clientAppointmentsQueryOptions(input: {
	clientId: string;
	view?: ClientAppointmentView;
	limit?: number;
	cursor?: string;
}) {
	const data = { clientId: input.clientId, view: input.view ?? "upcoming", limit: input.limit ?? 25, cursor: input.cursor };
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

export function offeringsQueryOptions() {
	return queryOptions<OfferingRecord[]>({
		queryKey: providerAppQueryKeys.offerings,
		queryFn: () => listOfferingsFn(),
		staleTime: 2 * 60_000,
		gcTime: 15 * 60_000,
		refetchOnMount: true,
		refetchOnWindowFocus: true,
	});
}

export function providerLocationSettingsQueryOptions() {
	return queryOptions<ProviderLocationSettings>({
		queryKey: providerAppQueryKeys.locations,
		queryFn: () => getProviderLocationSettingsFn(),
	});
}

export function eventsQueryOptions() {
	return queryOptions<EventRecord[]>({
		queryKey: providerAppQueryKeys.events,
		queryFn: () => listEventsFn(),
		staleTime: 5 * 60_000,
		gcTime: 30 * 60_000,
		refetchOnMount: false,
		refetchOnWindowFocus: false,
	});
}

export function articlesQueryOptions() {
	return queryOptions<ArticleRecord[]>({
		queryKey: providerAppQueryKeys.articles,
		queryFn: () => listArticlesFn(),
		staleTime: 5 * 60_000,
		gcTime: 30 * 60_000,
		refetchOnMount: false,
		refetchOnWindowFocus: false,
	});
}

export function articleQueryOptions(articleId: string) {
	return queryOptions<ArticleRecord>({
		queryKey: providerAppQueryKeys.article(articleId),
		queryFn: () => getArticleFn({ data: { id: articleId } }) as Promise<ArticleRecord>,
	});
}

export function profileSummaryQueryOptions() {
	return queryOptions<ProviderProfileSummary>({
		queryKey: providerAppQueryKeys.profileSummary,
		queryFn: () => getProviderProfileSummaryFn(),
		staleTime: 10 * 60_000,
		gcTime: 30 * 60_000,
		refetchOnMount: false,
		refetchOnWindowFocus: false,
	});
}

export function analyticsQueryOptions(
	range: { from: string; to: string },
	loadAnalytics: typeof getProviderAnalyticsFn = getProviderAnalyticsFn,
) {
	return queryOptions<ProviderAnalytics>({
		queryKey: providerAppQueryKeys.analytics(range),
		queryFn: () => loadAnalytics({ data: range }) as Promise<ProviderAnalytics>,
		staleTime: 0,
		gcTime: 5 * 60_000,
		refetchOnMount: false,
		refetchOnWindowFocus: false,
	});
}

export function providerPageContentQueryOptions() {
	return queryOptions<ProviderPageContentEditorData>({
		queryKey: providerAppQueryKeys.pageContent,
		queryFn: () => getProviderPageContentEditorFn() as Promise<ProviderPageContentEditorData>,
		staleTime: 30_000,
	});
}

export function inboxSummaryQueryOptions() {
	return queryOptions<InboxData>({
		queryKey: providerAppQueryKeys.inboxSummary,
		queryFn: () => inboxClient.listInbox(),
	});
}

export function inboxConversationQueryOptions(conversationId: string) {
	return queryOptions<InboxMessage[]>({
		queryKey: providerAppQueryKeys.inboxConversation(conversationId),
		queryFn: () => inboxClient.listConversationHistory(conversationId),
	});
}
