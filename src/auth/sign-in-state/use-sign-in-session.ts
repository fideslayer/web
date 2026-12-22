import { useEffect, useRef } from "react";
import { identifyProductAnalyticsUser } from "../../product-analytics/product-analytics";
import { isAuthCallbackPath } from "../callback/auth-callback-path";
import { recordSuccessfulSignIn } from "./last-sign-in";
import { captureSignInEvent } from "./sign-in-events";

// Runs after Auth0 settles. A signed-in user is identified, a finished sign-in is counted,
// and the sign-in is saved on this device. Nothing is saved on form submit, only once the session exists.
export function useSignInSession(
  isAuthenticated: boolean,
  user: { sub?: string; email?: string } | undefined,
) {
  // Only a page that loaded as the auth callback finished a sign-in. A reload with a saved session did not.
  const startedOnCallback = useRef(isAuthCallbackPath());
  useEffect(() => {
    if (isAuthenticated && user?.sub)
      identifyProductAnalyticsUser(user.sub, user.email);
  }, [isAuthenticated, user?.sub, user?.email]);
  // Runs after the identify effect, so the event belongs to the signed-in person.
  useEffect(() => {
    if (!isAuthenticated || !startedOnCallback.current) return;
    startedOnCallback.current = false;
    captureSignInEvent("sign_in_succeeded");
  }, [isAuthenticated]);
  useEffect(() => {
    recordSuccessfulSignIn({
      succeeded: isAuthenticated,
      method: "email",
      email: user?.email,
    });
  }, [isAuthenticated, user?.email]);
}
