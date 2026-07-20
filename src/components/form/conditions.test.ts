import { describe, expect, it } from "vitest";
import { evaluateCondition } from "./conditions";

describe("evaluateCondition", () => {
  it("resolves array-index paths using dot and bracket notation", () => {
    const formValues = {
      contacts: [
        { email: "first@example.com" },
        { email: "second@example.com" },
      ],
    };

    expect(
      evaluateCondition(["contacts.1.email", "eq", "second@example.com"], formValues),
    ).toBe(true);

    expect(
      evaluateCondition(["contacts[0].email", "eq", "first@example.com"], formValues),
    ).toBe(true);
  });
});
