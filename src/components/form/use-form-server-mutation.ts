import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import type { FormErrors } from "./validator";

type FormServerFn<TData, TResult> = (opts: { data: TData }) => Promise<TResult>;

type UseFormServerMutationOptions<TResult> = {
	onSuccess?: (result: TResult) => Promise<void> | void;
	getErrorMessage?: (error: unknown) => string;
	mapErrorToFormErrors?: (error: unknown) => FormErrors | null;
};

export function useFormServerMutation<TData, TResult>(
	serverFn: FormServerFn<TData, TResult>,
	options?: UseFormServerMutationOptions<TResult>
) {
	const invokeServerFn = useServerFn(serverFn);
	const [error, setError] = useState<string | null>(null);
	const [formErrors, setFormErrors] = useState<FormErrors | null>(null);

	const mutation = useMutation({
		mutationFn: invokeServerFn,
		onSuccess: options?.onSuccess
	});

	async function onSubmit(data: TData) {
		setError(null);
		setFormErrors(null);

		try {
			return await mutation.mutateAsync({ data });
		} catch (err) {
			const mappedFormErrors = options?.mapErrorToFormErrors?.(err) || null;
			if (mappedFormErrors) {
				setFormErrors(mappedFormErrors);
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
