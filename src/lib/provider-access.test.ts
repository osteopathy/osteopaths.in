import { describe, expect, it } from "vitest";
import {
  isProviderRoutePath,
  isPublicProviderEntryPath,
  isPublicProfileRoute,
  shouldRequireProviderSession,
} from "./provider-access";

const knownServiceSlugs = new Set(["osteopathy", "photography"]);

describe("provider access routing", () => {
  it("treats provider app routes as protected unless explicitly public", () => {
    expect(isProviderRoutePath("/osteopathy", knownServiceSlugs)).toBe(true);
    expect(isProviderRoutePath("/osteopathy/inbox", knownServiceSlugs)).toBe(true);
    expect(isProviderRoutePath("/osteopathy/inbox/abc", knownServiceSlugs)).toBe(true);
    expect(isPublicProviderEntryPath("/osteopathy/about", knownServiceSlugs)).toBe(true);
    expect(isPublicProviderEntryPath("/osteopathy/onboarding", knownServiceSlugs)).toBe(true);
    expect(shouldRequireProviderSession("/osteopathy/about", knownServiceSlugs)).toBe(false);
    expect(shouldRequireProviderSession("/osteopathy/inbox", knownServiceSlugs)).toBe(true);
  });

  it("generalizes to any Service slug that exists, not just osteopathy", () => {
    expect(isProviderRoutePath("/photography/appointments", knownServiceSlugs)).toBe(true);
    expect(isPublicProviderEntryPath("/photography/onboarding-status", knownServiceSlugs)).toBe(true);
    expect(shouldRequireProviderSession("/photography/clients", knownServiceSlugs)).toBe(true);
  });

  it("does not treat an unknown first segment as a provider route", () => {
    expect(isProviderRoutePath("/unknown-service/about", knownServiceSlugs)).toBe(false);
    expect(isPublicProviderEntryPath("/unknown-service/about", knownServiceSlugs)).toBe(false);
    expect(shouldRequireProviderSession("/unknown-service/about", knownServiceSlugs)).toBe(false);
  });

  it("still recognizes a Service slug that is no longer discoverable, e.g. retired", () => {
    // isProviderRoutePath/shouldRequireProviderSession only care whether the
    // slug exists at all, regardless of any status a Service may carry -
    // an already-approved provider must still reach their own dashboard.
    const retiredIncluded = new Set(["osteopathy", "retired-service"]);
    expect(isProviderRoutePath("/retired-service/dashboard", retiredIncluded)).toBe(true);
    expect(shouldRequireProviderSession("/retired-service/dashboard", retiredIncluded)).toBe(true);
  });

  it("keeps public profile path detection in one place", () => {
    expect(isPublicProfileRoute("/")).toBe(false);
    expect(isPublicProfileRoute("/about")).toBe(false);
    expect(isPublicProfileRoute("/brand")).toBe(false);
    expect(isPublicProfileRoute("/alice")).toBe(true);
    expect(isPublicProfileRoute("/alice/article")).toBe(false);
  });
});
