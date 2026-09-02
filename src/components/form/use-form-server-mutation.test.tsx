// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useFormServerMutation } from "./use-form-server-mutation";

const invokeServerFn = vi.fn(async () => {
	throw {
		issues: [{ path: ["address", "street"], message: "Street is required" }],
	};
});

vi.mock("@tanstack/react-start", () => ({
	useServerFn: () => invokeServerFn,
}));

afterEach(() => {
	cleanup();
	invokeServerFn.mockClear();
});

describe("useFormServerMutation", () => {
	it("notifies callers when server validation errors are mapped to fields", async () => {
		const onFormErrors = vi.fn();
		const queryClient = new QueryClient();
		const wrapper = ({ children }: { children: React.ReactNode }) => (
			<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
		);
		const { result } = renderHook(
			() => useFormServerMutation((() => {}) as never, { onFormErrors }),
			{ wrapper },
		);

		await act(async () => {
			await result.current.onSubmit({});
		});

		expect(onFormErrors).toHaveBeenCalledWith({
			"address.street": "Street is required",
		});
	});
});
