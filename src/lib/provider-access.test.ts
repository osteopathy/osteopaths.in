import { describe, expect, it } from "vitest";
import {
  isProviderRoutePath,
  isPublicProviderEntryPath,
  isPublicProfileRoute,
  shouldRequireProviderSession,
} from "./provider-access";

describe("provider access routing", () => {
  it("treats provider app routes as protected unless explicitly public", () => {
    expect(isProviderRoutePath("/osteopathy")).toBe(true);
    expect(isProviderRoutePath("/osteopathy/inbox")).toBe(true);
    expect(isProviderRoutePath("/osteopathy/inbox/abc")).toBe(true);
    expect(isPublicProviderEntryPath("/osteopathy/about")).toBe(true);
    expect(isPublicProviderEntryPath("/osteopathy/onboarding")).toBe(true);
    expect(shouldRequireProviderSession("/osteopathy/about")).toBe(false);
    expect(shouldRequireProviderSession("/osteopathy/inbox")).toBe(true);
  });

  it("keeps public profile path detection in one place", () => {
    expect(isPublicProfileRoute("/")).toBe(false);
    expect(isPublicProfileRoute("/about")).toBe(false);
    expect(isPublicProfileRoute("/brand")).toBe(false);
    expect(isPublicProfileRoute("/alice")).toBe(true);
    expect(isPublicProfileRoute("/alice/article")).toBe(false);
  });
});
