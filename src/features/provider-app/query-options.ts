import {
	queryOptions,
	type EnsureQueryDataOptions,
	type QueryClient,
	type QueryKey,
} from "@tanstack/react-query";
import { listAppointmentsFn } from "./appointments/functions";
import type { AppointmentListFilters, AppointmentRecord } from "./appointments/server";
import { listArticlesFn } from "./articles/functions";
import type { ArticleRecord } from "./articles/server";
import { getClientFn, listClientsFn } from "./clients/functions";
import type { ClientListFilters, ClientRecord } from "./clients/server";
import { listEventsFn } from "./events/functions";
import type { EventRecord } from "./events/server";
import { inboxClient } from "./inbox/client";
import type { InboxData, InboxMessage } from "./inbox/types";
import { listOfferingsFn } from "./offerings/functions";
import type { OfferingRecord } from "./offerings/server";
import { getProviderProfileSummaryFn } from "../osteopathy/provider-profile.functions";
import type { ProviderProfileSummary } from "../osteopathy/types";

export const INBOX_SUMMARY_QUERY_KEY = ["provider-app", "inbox", "summary"] as const;
export const inboxConversationQueryKey = (conversationId: string) => ["provider-app", "inbox", "conversation", conversationId] as const;

export const providerAppQueryKeys = {
	appointments: ["provider-app", "appointments"] as const,
	appointmentsWithFilters: (filters: AppointmentListFilters) => ["provider-app", "appointments", filters] as const,
	clients: ["provider-app", "clients"] as const,
	clientsWithFilters: (filters: ClientListFilters) => ["provider-app", "clients", filters] as const,
	client: (clientId: string) => ["provider-app", "clients", clientId] as const,
	offerings: ["provider-app", "offerings"] as const,
	events: ["provider-app", "events"] as const,
	articles: ["provider-app", "articles"] as const,
	profileSummary: ["provider-app", "profile-summary"] as const,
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
	return queryOptions<ClientRecord>({
		queryKey: providerAppQueryKeys.client(clientId),
		queryFn: () => (getClientFn as unknown as (input: { data: { id: string } }) => Promise<ClientRecord>)({ data: { id: clientId } }),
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
