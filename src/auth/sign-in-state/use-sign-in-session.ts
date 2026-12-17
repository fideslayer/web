import { useEffect } from "react";
import { identifyProductAnalyticsUser } from "../../product-analytics";
import { recordSuccessfulSignIn } from "./last-sign-in";

// Runs after Auth0 settles. A signed-in user is identified, and the sign-in is saved
// on this device. Nothing is saved on form submit, only once the session exists.
export function useSignInSession(
  isAuthenticated: boolean,
  user: { sub?: string; email?: string } | undefined,
) {
  useEffect(() => {
    if (isAuthenticated && user?.sub)
      identifyProductAnalyticsUser(user.sub, user.email);
  }, [isAuthenticated, user?.sub, user?.email]);
  useEffect(() => {
    recordSuccessfulSignIn({
      succeeded: isAuthenticated,
      method: "email",
      email: user?.email,
    });
  }, [isAuthenticated, user?.email]);
}
