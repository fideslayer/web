import posthog from "posthog-js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  identifyProductAnalyticsUser,
  initializeProductAnalytics,
} from "./product-analytics";

vi.mock("posthog-js", () => ({
  default: { init: vi.fn(), identify: vi.fn(), reset: vi.fn() },
}));

const production = { mode: "production", screenshotMode: false };

describe("product analytics", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not start PostHog without a project key", () => {
    initializeProductAnalytics({
      apiKey: undefined,
      apiHost: undefined,
      ...production,
    });

    expect(posthog.init).not.toHaveBeenCalled();
  });

  it("starts with masked session replay and identifies by Auth0 subject only", () => {
    initializeProductAnalytics({
      apiKey: "phc_test",
      apiHost: undefined,
      ...production,
    });

    expect(posthog.init).toHaveBeenCalledWith(
      "phc_test",
      expect.objectContaining({
        api_host: "https://eu.i.posthog.com",
        person_profiles: "identified_only",
        session_recording: { maskAllInputs: true, maskTextSelector: "*" },
      }),
    );

    identifyProductAnalyticsUser("auth0|user-123");

    expect(posthog.identify).toHaveBeenCalledWith("auth0|user-123");
  });
});
