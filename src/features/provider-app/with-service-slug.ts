type StandardSchemaLike<TInput, TOutput> = {
	"~standard": {
		validate: (
			input: unknown,
		) =>
			| { value: unknown; issues?: undefined }
			| { issues: ReadonlyArray<{ message: string; path?: ReadonlyArray<PropertyKey> }> }
			| Promise<
					| { value: unknown; issues?: undefined }
					| { issues: ReadonlyArray<{ message: string; path?: ReadonlyArray<PropertyKey> }> }
			  >;
		// Required (not optional) so TInput/TOutput are inferred from here only,
		// never from `validate`'s structurally-untyped return value.
		types: { input: TInput; output: TOutput };
	};
};

/**
 * Wraps a form schema (from `defineForm`) so a `createServerFn` validator also
 * requires a `service` slug alongside the form's own fields, without adding a
 * `service` field to the form itself or touching any `<Form>` call site.
 *
 * The Service slug always comes from the current route's `$service` param,
 * never from user input, so it only needs a plain existence check here — the
 * wrapped schema's own Standard Schema validation still drives every
 * user-facing field error exactly as before.
 */
export function withServiceSlug<TInput, TOutput>(schema: StandardSchemaLike<TInput, TOutput>) {
	return async (
		raw: { service: string } & TInput,
	): Promise<{ service: string; data: TOutput }> => {
		const { service, ...rest } = (raw ?? {}) as Record<string, unknown> & { service?: unknown };
		if (typeof service !== "string" || !service.trim()) {
			throw new Error("Missing service context.");
		}

		const result = await schema["~standard"].validate(rest);
		if ("issues" in result && result.issues) {
			const error = new Error("Validation failed") as Error & { issues: typeof result.issues };
			error.issues = result.issues;
			throw error;
		}

		return { service, data: (result as { value: unknown }).value as TOutput };
	};
}
