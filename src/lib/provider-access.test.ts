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
    expect(isProviderRoutePath("/osteopathy/inbox", knownServiceSlugs)).toBe(true);
    expect(isProviderRoutePath("/osteopathy/inbox/abc", knownServiceSlugs)).toBe(true);
    expect(isPublicProviderEntryPath("/osteopathy/about", knownServiceSlugs)).toBe(true);
    expect(isPublicProviderEntryPath("/osteopathy/onboarding", knownServiceSlugs)).toBe(true);
    expect(shouldRequireProviderSession("/osteopathy/about", knownServiceSlugs)).toBe(false);
    expect(shouldRequireProviderSession("/osteopathy/inbox", knownServiceSlugs)).toBe(true);
  });

  it("does not treat a bare-root known-Service-slug path as a provider route, but keeps nested paths under it as one", () => {
    // Since ticket 05, a bare `/$service` URL renders the public
    // ServiceDirectoryPage (site chrome should show, no session required),
    // while anything nested under it still renders the authenticated
    // ProviderAppShell (chrome hidden, session required unless it's one of
    // the public entry suffixes).
    expect(isProviderRoutePath("/osteopathy", knownServiceSlugs)).toBe(false);
    expect(isProviderRoutePath("/osteopathy/dashboard", knownServiceSlugs)).toBe(true);
    expect(shouldRequireProviderSession("/osteopathy", knownServiceSlugs)).toBe(false);
    expect(shouldRequireProviderSession("/osteopathy/dashboard", knownServiceSlugs)).toBe(true);
  });

  it("treats a Service's presentation page as public, without needing a provider session", () => {
    expect(isPublicProviderEntryPath("/photography/presentation", knownServiceSlugs)).toBe(true);
    expect(shouldRequireProviderSession("/photography/presentation", knownServiceSlugs)).toBe(false);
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
    expect(isPublicProfileRoute("/", knownServiceSlugs)).toBe(false);
    expect(isPublicProfileRoute("/about", knownServiceSlugs)).toBe(false);
    expect(isPublicProfileRoute("/brand", knownServiceSlugs)).toBe(false);
    expect(isPublicProfileRoute("/alice", knownServiceSlugs)).toBe(true);
    expect(isPublicProfileRoute("/alice/article", knownServiceSlugs)).toBe(false);
  });

  it("does not treat a bare-root known-Service-slug path as a public username profile", () => {
    // Since ticket 05, `/osteopathy` is that Service's own public directory
    // page, not a `/$username` profile - isPublicProfileRoute must defer to
    // the Service-slug branch so __root.tsx's showSiteChrome computation
    // (which ORs this together with isProviderRoutePath) still shows chrome.
    expect(isPublicProfileRoute("/osteopathy", knownServiceSlugs)).toBe(false);
    expect(isPublicProfileRoute("/photography", knownServiceSlugs)).toBe(false);
  });
});
