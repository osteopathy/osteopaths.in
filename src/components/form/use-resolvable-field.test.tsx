// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { useLazyDefaultValue } from "./use-resolvable-field";

afterEach(() => {
	cleanup();
});

function LazyDefaultHarness({
	resolver,
}: {
	resolver: () => Promise<string>;
}) {
	const [value, setValue] = useState("");
	const { isLoadingDefault } = useLazyDefaultValue(
		resolver,
		value,
		(nextValue) => setValue(String(nextValue ?? "")),
	);

	return (
		<div>
			<div>{isLoadingDefault ? "loading" : "ready"}</div>
			<input
				aria-label="Lazy field"
				value={value}
				onChange={(event) => setValue(event.currentTarget.value)}
			/>
		</div>
	);
}

describe("useLazyDefaultValue", () => {
	it("does not re-trigger the resolver after user input", async () => {
		const resolver = vi.fn(async () => "Grace Hopper");

		render(<LazyDefaultHarness resolver={resolver} />);

		await waitFor(() => {
			expect((screen.getByLabelText("Lazy field") as HTMLInputElement).value).toBe("Grace Hopper");
		});

		expect(resolver).toHaveBeenCalledTimes(1);

		fireEvent.change(screen.getByLabelText("Lazy field"), {
			target: { value: "Manual override" },
		});

		await waitFor(() => {
			expect((screen.getByLabelText("Lazy field") as HTMLInputElement).value).toBe("Manual override");
		});

		expect(resolver).toHaveBeenCalledTimes(1);
	});
});
