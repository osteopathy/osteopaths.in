import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import type { FormErrors } from "./validator";

type ValidationIssue = {
	message?: string;
	path?: Array<string | number>;
};

type FormServerFn<TData = unknown, TResult = unknown> =
	(opts: { data: TData }) => Promise<TResult>;

type InferFormServerData<TServerFn extends FormServerFn<any, any>> =
	Parameters<TServerFn>[0] extends { data: infer TData } ? TData : never;

type InferFormServerResult<TServerFn extends FormServerFn<any, any>> =
	Awaited<Awaited<ReturnType<TServerFn>>>;

type UseFormServerMutationOptions<TServerFn extends FormServerFn<any, any>> = {
	onSuccess?: (result: InferFormServerResult<TServerFn>) => Promise<void> | void;
	getErrorMessage?: (error: unknown) => string;
	mapErrorToFormErrors?: (error: unknown) => FormErrors | null;
	onFormErrors?: (errors: FormErrors) => void;
};

function isValidationIssue(value: unknown): value is ValidationIssue {
	if (!value || typeof value !== "object") {
		return false;
	}

	const record = value as ValidationIssue;
	return Array.isArray(record.path) && typeof record.message === "string";
}

function parseIssuesFromString(input?: string | null): ValidationIssue[] {
	if (!input) {
		return [];
	}

	try {
		const parsed = JSON.parse(input);
		if (Array.isArray(parsed)) {
			return parsed.filter(isValidationIssue);
		}
	} catch {
		// Ignore non-JSON messages.
	}

	return [];
}

function getIssuesFromUnknown(error: unknown): ValidationIssue[] {
	if (!error || typeof error !== "object") {
		return [];
	}

	const source = error as {
		issues?: unknown;
		data?: unknown;
		cause?: { issues?: unknown; data?: unknown };
		message?: string;
	};

	const candidates = [
		source.issues,
		source.data,
		source.cause?.issues,
		source.cause?.data,
	];

	for (const candidate of candidates) {
		if (Array.isArray(candidate)) {
			const issues = candidate.filter(isValidationIssue);
			if (issues.length > 0) {
				return issues;
			}
		}
	}

	return parseIssuesFromString(source.message);
}

function mapIssuesToFormErrors(issues: ValidationIssue[]): FormErrors | null {
	if (issues.length === 0) {
		return null;
	}

	const mapped: FormErrors = {};

	for (const issue of issues) {
		if (!issue.path || issue.path.length === 0 || !issue.message) {
			continue;
		}

		const fieldPath = issue.path
			.map((segment) => String(segment))
			.join(".");

		const current = mapped[fieldPath];
		if (!current) {
			mapped[fieldPath] = issue.message;
			continue;
		}

		if (Array.isArray(current)) {
			mapped[fieldPath] = [...current, issue.message];
			continue;
		}

		mapped[fieldPath] = [current, issue.message];
	}

	return Object.keys(mapped).length > 0 ? mapped : null;
}

export function useFormServerMutation<TServerFn extends FormServerFn<any, any>>(
	serverFn: TServerFn,
	options?: UseFormServerMutationOptions<TServerFn>
) {
	const invokeServerFn = useServerFn(serverFn);
	type MutationVariables = Parameters<TServerFn>[0];
	type MutationResult = InferFormServerResult<TServerFn>;
	const [error, setError] = useState<string | null>(null);
	const [formErrors, setFormErrors] = useState<FormErrors | null>(null);
	const mutationFn = async (variables: MutationVariables): Promise<MutationResult> => {
		const result = await invokeServerFn(...([variables] as Parameters<TServerFn>));
		return await result as MutationResult;
	};

	const mutation = useMutation<MutationResult, unknown, MutationVariables>({
		mutationFn,
		onSuccess: options?.onSuccess
	});

	async function onSubmit(data: InferFormServerData<TServerFn>) {
		setError(null);
		setFormErrors(null);

		try {
			return await mutation.mutateAsync({ data } as MutationVariables);
		} catch (err) {
			const mappedFormErrors =
				options?.mapErrorToFormErrors?.(err) ||
				mapIssuesToFormErrors(getIssuesFromUnknown(err));
			if (mappedFormErrors) {
				setFormErrors(mappedFormErrors);
				options?.onFormErrors?.(mappedFormErrors);
			}

			setError(
				options?.getErrorMessage?.(err) ||
				(err instanceof Error ? err.message : "Something went wrong")
			);
			return null;
		}
	}

	return {
		onSubmit,
		error,
		formErrors,
		setFormErrors,
		setError,
		isPending: mutation.isPending,
		mutation
	};
}
