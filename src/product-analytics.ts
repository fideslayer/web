import posthog from "posthog-js";
import { clientEnv, screenshotMode, viteMode } from "./env";

// Same-origin path rewritten by next.config.mjs, so ad blockers do not drop events.
const defaultIngestHost = "/ingest";

export interface ProductAnalyticsConfig {
  apiKey: string | undefined;
  apiHost: string | undefined;
  mode: string | undefined;
  screenshotMode: boolean;
}

let started = false;
let pendingSubject: string | undefined;

/** Drops URL query strings and fragments, so OAuth codes never leave the browser. */
export function withoutUrlQueries(
  properties: Record<string, unknown>,
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(properties).map(([key, value]) => [
      key,
      typeof value === "string" && /^https?:\/\//.test(value)
        ? value.split(/[?#]/, 1)[0]
        : value,
    ]),
  );
}

/** Starts PostHog only with a key, outside tests and screenshot captures. */
export function initializeProductAnalytics(
  config: ProductAnalyticsConfig = {
    apiKey: clientEnv.VITE_POSTHOG_KEY,
    apiHost: clientEnv.VITE_POSTHOG_HOST,
    mode: viteMode,
    screenshotMode,
  },
): void {
  if (started) return;
  if (!config.apiKey || config.screenshotMode || config.mode === "test") return;

  posthog.init(config.apiKey, {
    api_host: config.apiHost ?? defaultIngestHost,
    ui_host: "https://eu.posthog.com",
    person_profiles: "identified_only",
    capture_pageview: "history_change",
    autocapture: true,
    // Autocapture sends clicked element text and attributes unless masked; replay masking does not cover it.
    mask_all_text: true,
    mask_all_element_attributes: true,
    disable_session_recording: false,
    respect_dnt: true,
    session_recording: { maskAllInputs: true, maskTextSelector: "*" },
    before_send: (event) =>
      event
        ? { ...event, properties: withoutUrlQueries(event.properties) }
        : event,
  });
  started = true;
  if (pendingSubject) {
    posthog.identify(pendingSubject);
    pendingSubject = undefined;
  }
}

/** Sends only the Auth0 subject as the distinct ID, never email or name. */
export function identifyProductAnalyticsUser(subject: string): void {
  if (started) posthog.identify(subject);
  else pendingSubject = subject;
}

export function resetProductAnalytics(): void {
  if (started) posthog.reset();
}
