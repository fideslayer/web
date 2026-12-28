import { captureProductAnalyticsEvent } from "../../product-analytics/product-analytics";

/** Every sign-in event, in the order a successful sign-in sends them. The spec checks each one is sent. @public */
export const SIGN_IN_EVENTS = [
  "sign_in_viewed",
  "sign_in_started",
  "sign_in_succeeded",
] as const;

export type SignInEvent = (typeof SIGN_IN_EVENTS)[number];

export function captureSignInEvent(name: SignInEvent): void {
  captureProductAnalyticsEvent(name);
}
