import posthog from "posthog-js";
import { clientEnv, screenshotMode, viteMode } from "../env";

// Same-origin path rewritten by next.config.mjs, so ad blockers do not drop events.
const defaultIngestHost = "/ingest";

export interface ProductAnalyticsConfig {
  apiKey: string | undefined;
  apiHost: string | undefined;
  mode: string | undefined;
  screenshotMode: boolean;
}

let started = false;
// PostHog starts after the page is idle, later than the sign-in page can render. Events wait here until then.
const pendingEventLimit = 20;
const pendingEvents: string[] = [];
let pendingIdentity: { subject: string; email?: string } | undefined;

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

/** Person properties (`$set`, `$set_once`) carry URLs too, so they get the same scrub. */
function withoutPersonUrlQueries(
  properties: Record<string, unknown> | undefined,
): Record<string, unknown> | undefined {
  return properties ? withoutUrlQueries(properties) : properties;
}

/** True on Auth0 callback URLs, where the query holds OAuth `code` and `state`. */
export function hasOAuthCallbackParams(search: string): boolean {
  const parameters = new URLSearchParams(search);
  return parameters.has("code") || parameters.has("state");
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
    // Recording waits for the Auth0 callback to clear OAuth params from the URL.
    disable_session_recording: hasOAuthCallbackParams(
      globalThis.location?.search ?? "",
    ),
    respect_dnt: true,
    session_recording: { maskAllInputs: true, maskTextSelector: "*" },
    before_send: (event) =>
      event
        ? {
            ...event,
            properties: withoutUrlQueries(event.properties),
            $set: withoutPersonUrlQueries(event.$set),
            $set_once: withoutPersonUrlQueries(event.$set_once),
          }
        : event,
  });
  started = true;
  if (pendingIdentity) {
    identify(pendingIdentity.subject, pendingIdentity.email);
    pendingIdentity = undefined;
  }
  for (const name of pendingEvents.splice(0)) posthog.capture(name);
}

function identify(subject: string, email: string | undefined): void {
  posthog.identify(subject, email ? { email } : undefined);
}

/** Uses the Auth0 subject as the distinct ID and the email as a person property, so PostHog shows who the person is. */
export function identifyProductAnalyticsUser(
  subject: string,
  email?: string,
): void {
  if (started) identify(subject, email);
  else pendingIdentity = { subject, email };
}

/** Sends one named product event. Before PostHog starts it keeps a few events and sends them at start. */
export function captureProductAnalyticsEvent(name: string): void {
  if (started) posthog.capture(name);
  else if (pendingEvents.length < pendingEventLimit) pendingEvents.push(name);
}

/** Starts recording once the callback URL no longer carries OAuth params. */
export function resumeProductAnalyticsRecording(): void {
  if (!started || posthog.sessionRecordingStarted()) return;
  if (hasOAuthCallbackParams(globalThis.location?.search ?? "")) return;
  posthog.startSessionRecording();
}

export function resetProductAnalytics(): void {
  pendingIdentity = undefined;
  if (started) posthog.reset();
}
