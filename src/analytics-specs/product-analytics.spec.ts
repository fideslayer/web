import { beforeEach, describe, expect, it, vi } from "vitest";
import posthog from "posthog-js";

vi.mock("posthog-js", () => ({
  default: { init: vi.fn(), identify: vi.fn(), reset: vi.fn() },
}));

const production = { mode: "production", screenshotMode: false };

/** Reloads the module so each test starts with no started or pending state. */
async function loadAnalytics() {
  vi.resetModules();
  return import("../product-analytics/product-analytics");
}

describe("product analytics", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not start PostHog without a project key", async () => {
    const analytics = await loadAnalytics();

    analytics.initializeProductAnalytics({
      apiKey: undefined,
      apiHost: undefined,
      ...production,
    });

    expect(posthog.init).not.toHaveBeenCalled();
  });

  it("starts with masked capture and session replay, and identifies by Auth0 subject", async () => {
    const analytics = await loadAnalytics();

    analytics.initializeProductAnalytics({
      apiKey: "phc_test",
      apiHost: undefined,
      ...production,
    });

    expect(posthog.init).toHaveBeenCalledWith(
      "phc_test",
      expect.objectContaining({
        api_host: "/ingest",
        ui_host: "https://eu.posthog.com",
        person_profiles: "identified_only",
        mask_all_text: true,
        mask_all_element_attributes: true,
        session_recording: { maskAllInputs: true, maskTextSelector: "*" },
      }),
    );

    analytics.identifyProductAnalyticsUser("auth0|user-123");

    expect(posthog.identify).toHaveBeenCalledWith("auth0|user-123", undefined);
  });

  it("sends the email as a person property with the Auth0 subject", async () => {
    const analytics = await loadAnalytics();

    analytics.initializeProductAnalytics({
      apiKey: "phc_test",
      apiHost: undefined,
      ...production,
    });
    analytics.identifyProductAnalyticsUser("auth0|user-123", "ada@example.com");

    expect(posthog.identify).toHaveBeenCalledWith("auth0|user-123", {
      email: "ada@example.com",
    });
  });

  it("applies an identify call made before init once init runs", async () => {
    const analytics = await loadAnalytics();

    analytics.identifyProductAnalyticsUser("auth0|early");
    expect(posthog.identify).not.toHaveBeenCalled();

    analytics.initializeProductAnalytics({
      apiKey: "phc_test",
      apiHost: undefined,
      ...production,
    });

    expect(posthog.identify).toHaveBeenCalledTimes(1);
    expect(posthog.identify).toHaveBeenCalledWith("auth0|early", undefined);
  });

  it("applies a pending identify with its email once init runs", async () => {
    const analytics = await loadAnalytics();

    analytics.identifyProductAnalyticsUser("auth0|early", "ada@example.com");
    expect(posthog.identify).not.toHaveBeenCalled();

    analytics.initializeProductAnalytics({
      apiKey: "phc_test",
      apiHost: undefined,
      ...production,
    });

    expect(posthog.identify).toHaveBeenCalledTimes(1);
    expect(posthog.identify).toHaveBeenCalledWith("auth0|early", {
      email: "ada@example.com",
    });
  });

  it("drops a pending identify when the user signs out before init", async () => {
    const analytics = await loadAnalytics();

    analytics.identifyProductAnalyticsUser("auth0|early", "ada@example.com");
    analytics.resetProductAnalytics();
    analytics.initializeProductAnalytics({
      apiKey: "phc_test",
      apiHost: undefined,
      ...production,
    });

    expect(posthog.identify).not.toHaveBeenCalled();
  });

  it("initializes PostHog only once", async () => {
    const analytics = await loadAnalytics();
    const config = { apiKey: "phc_test", apiHost: undefined, ...production };

    analytics.initializeProductAnalytics(config);
    analytics.initializeProductAnalytics(config);

    expect(posthog.init).toHaveBeenCalledTimes(1);
  });

  it("strips query strings and fragments from URL properties only", async () => {
    const analytics = await loadAnalytics();

    expect(
      analytics.withoutUrlQueries({
        $current_url: "https://app.example/callback?code=x&state=y#top",
        label: "Save",
        count: 3,
      }),
    ).toEqual({
      $current_url: "https://app.example/callback",
      label: "Save",
      count: 3,
    });
  });
});
