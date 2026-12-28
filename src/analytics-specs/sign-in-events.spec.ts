import { beforeEach, describe, expect, it, vi } from "vitest";
import posthog from "posthog-js";

vi.mock("posthog-js", () => ({
  default: {
    init: vi.fn(),
    identify: vi.fn(),
    reset: vi.fn(),
    capture: vi.fn(),
  },
}));

const production = {
  apiKey: "phc_test",
  apiHost: undefined,
  mode: "production",
  screenshotMode: false,
};

/** Reloads the modules so each test starts with PostHog not started. */
async function loadSignInEvents() {
  vi.resetModules();
  const analytics = await import("../product-analytics/product-analytics");
  const events = await import("../auth/sign-in-state/sign-in-events");
  return { analytics, ...events };
}

describe("sign-in events", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sends each sign-in event in order", async () => {
    const { analytics, SIGN_IN_EVENTS, captureSignInEvent } =
      await loadSignInEvents();
    analytics.initializeProductAnalytics(production);

    for (const name of SIGN_IN_EVENTS) captureSignInEvent(name);

    expect(vi.mocked(posthog.capture).mock.calls).toEqual([
      ["sign_in_viewed"],
      ["sign_in_started"],
      ["sign_in_succeeded"],
    ]);
  });

  it("keeps events sent before PostHog starts and sends them in order at start", async () => {
    const { analytics, captureSignInEvent } = await loadSignInEvents();

    captureSignInEvent("sign_in_viewed");
    captureSignInEvent("sign_in_started");
    expect(posthog.capture).not.toHaveBeenCalled();

    analytics.initializeProductAnalytics(production);

    expect(vi.mocked(posthog.capture).mock.calls).toEqual([
      ["sign_in_viewed"],
      ["sign_in_started"],
    ]);
  });

  it("sends nothing when PostHog never starts", async () => {
    const { analytics, captureSignInEvent } = await loadSignInEvents();

    captureSignInEvent("sign_in_viewed");
    analytics.initializeProductAnalytics({ ...production, apiKey: undefined });

    expect(posthog.capture).not.toHaveBeenCalled();
  });
});
