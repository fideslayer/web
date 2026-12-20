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

async function loadStartedEvents() {
  vi.resetModules();
  const analytics = await import("../../product-analytics");
  analytics.initializeProductAnalytics({
    apiKey: "phc_test",
    apiHost: undefined,
    mode: "production",
    screenshotMode: false,
  });
  return import("./sign-in-events");
}

describe("sign-in events", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sends each sign-in event in order", async () => {
    const { SIGN_IN_EVENTS, captureSignInEvent } = await loadStartedEvents();

    for (const name of SIGN_IN_EVENTS) captureSignInEvent(name);

    expect(vi.mocked(posthog.capture).mock.calls).toEqual([
      ["sign_in_viewed"],
      ["sign_in_started"],
      ["sign_in_succeeded"],
    ]);
  });

  it("sends nothing before PostHog starts", async () => {
    vi.resetModules();
    const { captureSignInEvent } = await import("./sign-in-events");

    captureSignInEvent("sign_in_viewed");

    expect(posthog.capture).not.toHaveBeenCalled();
  });
});
