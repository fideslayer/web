import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import posthog from "posthog-js";

vi.mock("posthog-js", () => ({
  default: {
    init: vi.fn(),
    startSessionRecording: vi.fn(),
    sessionRecordingStarted: vi.fn(),
  },
}));

const production = { mode: "production", screenshotMode: false };

/** Reloads the module so each test starts with no started state. */
async function loadAnalytics() {
  vi.resetModules();
  return import("../product-analytics/product-analytics");
}

/** Simulates the browser URL query string for the next module load. */
function setSearch(search: string) {
  vi.stubGlobal("location", { search });
}

describe("product analytics session recording", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("detects OAuth callback params in the query string", async () => {
    const analytics = await loadAnalytics();

    expect(analytics.hasOAuthCallbackParams("?code=abc&state=xyz")).toBe(true);
    expect(analytics.hasOAuthCallbackParams("?state=xyz")).toBe(true);
    expect(analytics.hasOAuthCallbackParams("?source=x")).toBe(false);
    expect(analytics.hasOAuthCallbackParams("")).toBe(false);
  });

  it("disables session recording on an OAuth callback URL", async () => {
    setSearch("?code=abc&state=xyz");
    const analytics = await loadAnalytics();

    analytics.initializeProductAnalytics({
      apiKey: "phc_test",
      apiHost: undefined,
      ...production,
    });

    expect(posthog.init).toHaveBeenCalledWith(
      "phc_test",
      expect.objectContaining({ disable_session_recording: true }),
    );
  });

  it("keeps session recording enabled on a clean URL", async () => {
    setSearch("?source=x");
    const analytics = await loadAnalytics();

    analytics.initializeProductAnalytics({
      apiKey: "phc_test",
      apiHost: undefined,
      ...production,
    });

    expect(posthog.init).toHaveBeenCalledWith(
      "phc_test",
      expect.objectContaining({ disable_session_recording: false }),
    );
  });

  it("starts recording on resume only when started, idle, and off the callback URL", async () => {
    setSearch("?source=x");
    const analytics = await loadAnalytics();

    analytics.resumeProductAnalyticsRecording();
    expect(posthog.startSessionRecording).not.toHaveBeenCalled();

    analytics.initializeProductAnalytics({
      apiKey: "phc_test",
      apiHost: undefined,
      ...production,
    });
    vi.mocked(posthog.sessionRecordingStarted).mockReturnValueOnce(true);
    analytics.resumeProductAnalyticsRecording();
    expect(posthog.startSessionRecording).not.toHaveBeenCalled();

    analytics.resumeProductAnalyticsRecording();
    expect(posthog.startSessionRecording).toHaveBeenCalledTimes(1);
  });

  it("does not start recording on resume while the URL still has OAuth params", async () => {
    setSearch("?code=abc&state=xyz");
    const analytics = await loadAnalytics();

    analytics.initializeProductAnalytics({
      apiKey: "phc_test",
      apiHost: undefined,
      ...production,
    });
    analytics.resumeProductAnalyticsRecording();

    expect(posthog.startSessionRecording).not.toHaveBeenCalled();
  });
});
