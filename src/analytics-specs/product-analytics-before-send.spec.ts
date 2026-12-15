import { beforeEach, describe, expect, it, vi } from "vitest";
import posthog from "posthog-js";
import type { CaptureResult } from "posthog-js";

vi.mock("posthog-js", () => ({
  default: { init: vi.fn(), identify: vi.fn(), reset: vi.fn() },
}));

const production = { mode: "production", screenshotMode: false };

/** Reloads the module so each test starts with no started or pending state. */
async function loadAnalytics() {
  vi.resetModules();
  return import("../product-analytics");
}

/** Runs the before_send hook that the last init call registered. */
function sendThroughHook(event: Record<string, unknown>): CaptureResult {
  const hook = vi.mocked(posthog.init).mock.calls[0][1]?.before_send;
  if (typeof hook !== "function") throw new Error("before_send not registered");
  return hook(event as unknown as CaptureResult) as CaptureResult;
}

describe("product analytics before_send", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("strips OAuth query strings from event and person properties", async () => {
    const analytics = await loadAnalytics();
    analytics.initializeProductAnalytics({
      apiKey: "phc_test",
      apiHost: undefined,
      ...production,
    });
    const url = "https://app.example/callback?code=x&state=y";

    const sent = sendThroughHook({
      event: "$pageview",
      properties: { $current_url: url, label: "Save", count: 3 },
      $set: { $current_url: url, plan: "pro" },
      $set_once: { $initial_current_url: url },
    });

    expect(sent.properties).toEqual({
      $current_url: "https://app.example/callback",
      label: "Save",
      count: 3,
    });
    expect(sent.$set).toEqual({
      $current_url: "https://app.example/callback",
      plan: "pro",
    });
    expect(sent.$set_once).toEqual({
      $initial_current_url: "https://app.example/callback",
    });
  });

  it("leaves missing person property blocks undefined", async () => {
    const analytics = await loadAnalytics();
    analytics.initializeProductAnalytics({
      apiKey: "phc_test",
      apiHost: undefined,
      ...production,
    });

    const sent = sendThroughHook({ event: "$pageview", properties: {} });

    expect(sent.$set).toBeUndefined();
    expect(sent.$set_once).toBeUndefined();
  });
});
