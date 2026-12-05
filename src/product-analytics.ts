import posthog from "posthog-js";
import { clientEnv, screenshotMode, viteMode } from "./env";

const defaultIngestHost = "https://eu.i.posthog.com";

export interface ProductAnalyticsConfig {
  apiKey: string | undefined;
  apiHost: string | undefined;
  mode: string | undefined;
  screenshotMode: boolean;
}

let started = false;

/** Starts PostHog only with a key, outside tests and screenshot captures. */
export function initializeProductAnalytics(
  config: ProductAnalyticsConfig = {
    apiKey: clientEnv.VITE_POSTHOG_KEY,
    apiHost: clientEnv.VITE_POSTHOG_HOST,
    mode: viteMode,
    screenshotMode,
  },
): void {
  if (!config.apiKey || config.screenshotMode || config.mode === "test") return;

  posthog.init(config.apiKey, {
    api_host: config.apiHost ?? defaultIngestHost,
    person_profiles: "identified_only",
    capture_pageview: "history_change",
    autocapture: true,
    disable_session_recording: false,
    respect_dnt: true,
    session_recording: { maskAllInputs: true, maskTextSelector: "*" },
  });
  started = true;
}

/** Sends only the Auth0 subject as the distinct ID, never email or name. */
export function identifyProductAnalyticsUser(subject: string): void {
  if (started) posthog.identify(subject);
}

export function resetProductAnalytics(): void {
  if (started) posthog.reset();
}
